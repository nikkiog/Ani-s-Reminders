# Notion Task Reminders

Automatically sends daily Slack DM reminders with unchecked tasks from your Notion database.

## Features

- Sends Slack DMs at 8 AM EST every weekday (Monday-Friday)
- Shows all unchecked tasks from your Notion tracking sheet
- No notifications on weekends
- Runs automatically in the cloud (GitHub Actions)
- Click task names in Slack to jump directly to Notion

## Setup Guide (Simple Steps!)

### Part 1: Set Up Notion (5 minutes)

**Step 1: Create a Notion Integration**

1. Go to https://www.notion.so/my-integrations
2. Click **"+ New integration"**
3. Name it **"Task Reminder Bot"**
4. Select your workspace
5. Click **"Submit"**
6. Copy the **"Internal Integration Token"** (starts with `secret_`) - save this somewhere safe!

**Step 2: Connect Your Database to the Integration**

1. Open your Notion task tracking page
2. Click the **"..."** (three dots) in the top-right corner
3. Scroll down and click **"+ Add connections"**
4. Find and select **"Task Reminder Bot"**
5. Click **"Confirm"**

**Step 3: Get Your Database ID**

1. While viewing your Notion database, look at the URL in your browser
2. It looks like: `https://www.notion.so/workspace/XXXXX?v=YYYYY`
3. Copy the part between the last `/` and the `?` (the XXXXX part)
4. That's your database ID!

**Step 4: Make Sure Your Database Has the Right Properties**

Your Notion database needs:
- A checkbox property called **"Done"** (or similar - we'll adjust the code if needed)
- A property with task names (usually called "Name", "Task", or "Title")

### Part 2: Set Up Slack (10 minutes)

**Step 1: Create a Slack App**

1. Go to https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name it **"Task Reminder"**
4. Select your workspace
5. Click **"Create App"**

**Step 2: Add Permissions**

1. In the left sidebar, click **"OAuth & Permissions"**
2. Scroll down to **"Scopes"** → **"Bot Token Scopes"**
3. Click **"Add an OAuth Scope"**
4. Add these permissions:
   - `chat:write`
   - `users:read`

**Step 3: Install the App**

1. Scroll back to the top of the page
2. Click **"Install to Workspace"**
3. Click **"Allow"**
4. Copy the **"Bot User OAuth Token"** (starts with `xoxb-`) - save this!

**Step 4: Get Your Employee's Slack User ID**

1. In Slack, find your employee's profile
2. Click on their name/avatar
3. Click **"..."** (More) → **"Copy member ID"**
4. Save this ID (looks like `U01234567890`)

### Part 3: Set Up GitHub Actions (10 minutes)

**Step 1: Push This Code to GitHub**

If you haven't already:
```bash
cd notion-task-reminders
git init
git add .
git commit -m "Initial commit: Notion task reminder system"
```

Then push to GitHub (create a new repository if needed).

**Step 2: Add Secrets to GitHub**

1. Go to your GitHub repository
2. Click **"Settings"** → **"Secrets and variables"** → **"Actions"**
3. Click **"New repository secret"** and add these four secrets:

   - **Name:** `NOTION_API_KEY`
     **Value:** Your Notion integration token (the `secret_xxx` one)

   - **Name:** `NOTION_DATABASE_ID`
     **Value:** Your database ID from the URL

   - **Name:** `SLACK_BOT_TOKEN`
     **Value:** Your Slack bot token (the `xoxb-xxx` one)

   - **Name:** `SLACK_USER_ID`
     **Value:** Your employee's Slack user ID (the `U01234xxx` one)

**Step 3: Enable GitHub Actions**

1. In your repository, click the **"Actions"** tab
2. If prompted, click **"I understand my workflows, go ahead and enable them"**
3. You should see "Daily Task Reminders" workflow

**Step 4: Test It!**

1. Click on the **"Daily Task Reminders"** workflow
2. Click **"Run workflow"** → **"Run workflow"**
3. Wait about 30 seconds
4. Check if your employee received a Slack DM!

## How It Works

- **Every weekday at 8 AM EST**: GitHub Actions automatically runs the script
- **No weekends**: The script checks the day and skips Saturday/Sunday
- **Automatic**: Once set up, it runs forever without you doing anything
- **Free**: GitHub Actions gives you 2,000 free minutes per month (you'll use about 2 minutes/month)

## Customization

### Change the Time

Edit [.github/workflows/daily-reminders.yml](.github/workflows/daily-reminders.yml):

```yaml
cron: '0 13 * * 1-5'  # This is 8 AM EST (1 PM UTC)
```

Change `13` to a different hour:
- `12` = 7 AM EST
- `14` = 9 AM EST
- `15` = 10 AM EST

### Change the Checkbox Property Name

If your Notion checkbox isn't called "Done", edit [src/send-reminders.js](src/send-reminders.js) line 24:

```javascript
property: 'Done', // Change this to your property name like 'Complete' or 'Finished'
```

### Change the Task Name Property

If your task names are in a property that's not "Name", "Task", or "Title", edit [src/send-reminders.js](src/send-reminders.js) line 53:

```javascript
const nameProperty = task.properties.Name || task.properties.Task || task.properties.Title;
```

Add your property name to this list.

## Testing Locally

Want to test before setting up GitHub Actions?

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file:
   ```bash
   cp .env.example .env
   ```

3. Fill in your `.env` file with your tokens

4. Run the script:
   ```bash
   npm start
   ```

## Troubleshooting

### No Slack message received

- Check that all 4 GitHub secrets are set correctly
- Make sure the Slack bot has the `chat:write` permission
- Verify the Slack User ID is correct (try copying it again)
- Check the GitHub Actions logs for error messages

### "Database not found" error

- Make sure you connected your Notion database to the integration (Part 1, Step 2)
- Double-check the database ID is correct

### Wrong tasks showing up

- Check that your checkbox property is named "Done" (or update the code)
- Make sure your database is structured correctly

### Script runs but employee doesn't get notified

- The Slack User ID might be wrong - try finding it again
- Make sure your employee is in the same Slack workspace as the bot

## About the Monday 12 PM Reset

The current setup sends daily reminders at 8 AM. If you want to also do something special on Monday at 12 PM (like a weekly reset), let me know and I can add that feature!

## Need Help?

If you get stuck on any step, just ask! I can help you troubleshoot or adjust the system to fit your needs better.
