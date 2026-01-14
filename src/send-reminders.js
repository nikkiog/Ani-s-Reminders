require('dotenv').config();
const { Client } = require('@notionhq/client');
const { WebClient } = require('@slack/web-api');

// Initialize clients
const notion = new Client({ auth: process.env.NOTION_API_KEY });
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

// Configuration
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;
const SLACK_USER_ID = process.env.SLACK_USER_ID;

/**
 * Fetches all unchecked tasks from Notion database
 */
async function getUncompletedTasks() {
  try {
    const response = await notion.databases.query({
      database_id: NOTION_DATABASE_ID,
      filter: {
        property: 'Done', // Adjust this to match your checkbox property name
        checkbox: {
          equals: false
        }
      },
      sorts: [
        {
          property: 'Name', // Adjust if your task name property is different
          direction: 'ascending'
        }
      ]
    });

    return response.results;
  } catch (error) {
    console.error('Error fetching from Notion:', error.message);
    throw error;
  }
}

/**
 * Formats tasks into a readable Slack message
 */
function formatTasksForSlack(tasks) {
  if (tasks.length === 0) {
    return {
      text: "🎉 Great news! You have no pending tasks.",
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🎉 All Clear!',
            emoji: true
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: "You have no pending tasks on your plate right now. Enjoy your day!"
          }
        }
      ]
    };
  }

  const taskList = tasks.map((task, index) => {
    // Extract task name from Notion properties
    const nameProperty = task.properties.Name || task.properties.Task || task.properties.Title;
    let taskName = 'Unnamed Task';

    if (nameProperty) {
      if (nameProperty.title && nameProperty.title.length > 0) {
        taskName = nameProperty.title[0].plain_text;
      } else if (nameProperty.rich_text && nameProperty.rich_text.length > 0) {
        taskName = nameProperty.rich_text[0].plain_text;
      }
    }

    // Get task URL
    const taskUrl = task.url;

    return `${index + 1}. <${taskUrl}|${taskName}>`;
  }).join('\n');

  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '📋 Your Tasks for Today',
        emoji: true
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Good morning! Here's what's on your plate:\n\n${taskList}`
      }
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `📊 *${tasks.length}* task${tasks.length !== 1 ? 's' : ''} remaining | Click any task to open in Notion`
        }
      ]
    }
  ];

  return {
    text: `You have ${tasks.length} pending task${tasks.length !== 1 ? 's' : ''}`,
    blocks
  };
}

/**
 * Sends a DM to the specified Slack user
 */
async function sendSlackDM(message) {
  try {
    await slack.chat.postMessage({
      channel: SLACK_USER_ID,
      text: message.text,
      blocks: message.blocks,
      icon_emoji: ':clipboard:'
    });

    console.log('✅ Task reminder sent successfully to Slack');
  } catch (error) {
    console.error('❌ Error sending Slack message:', error.message);
    throw error;
  }
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 Starting daily task reminder...');

  // Check if it's a weekend
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday, 6 = Saturday

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    console.log('📅 It\'s the weekend! No reminders sent.');
    return;
  }

  // Fetch uncompleted tasks
  console.log('📥 Fetching tasks from Notion...');
  const tasks = await getUncompletedTasks();
  console.log(`📊 Found ${tasks.length} uncompleted task${tasks.length !== 1 ? 's' : ''}`);

  // Format and send message
  const message = formatTasksForSlack(tasks);
  console.log('📤 Sending reminder to Slack...');
  await sendSlackDM(message);

  console.log('✨ Task reminder completed successfully!');
}

// Run the script
main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
