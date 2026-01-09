# Contentful Unpublish Scheduler

Automatically schedule unpublish dates for Contentful entries when they are published using webhooks.

## ⚠️ Important Disclaimer

**This is a sample application provided for demonstration purposes only.**

- This application is **NOT covered by any Contentful SLAs**
- Use with **caution** in production environments
- Always test in a development or staging environment first
- Review and understand the code before deploying
- Monitor the service after deployment to ensure it behaves as expected
- Contentful is not responsible for any unintended unpublishing of content resulting from the use of this application

## Overview

This service listens for Contentful webhook events and automatically schedules entries to be unpublished after a configurable time period (default: 365 days).

## Features

- 🚀 **Automated**: Triggers automatically when entries are published
- ⚙️ **Configurable**: Set custom unpublish offset (days, weeks, months, years)
- 🔒 **Secure**: Optional webhook signature verification
- 📊 **Logging**: Clear logging for monitoring and debugging
- ☁️ **Serverless**: Deploy to Vercel, AWS Lambda, or any serverless platform

## Prerequisites

- Node.js 18+ installed
- A Contentful space with Content Management API access
- A hosting platform account (Vercel recommended for easy deployment)

## Setup Instructions

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/contentful-unpublish-scheduler.git
cd contentful-unpublish-scheduler
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
CONTENTFUL_SPACE_ID=your_space_id_here
CONTENTFUL_ENVIRONMENT=master
CONTENTFUL_MANAGEMENT_TOKEN=your_management_token_here
UNPUBLISH_OFFSET_DAYS=365
WEBHOOK_SECRET=your_webhook_secret_here
```

**Getting your Management Token:**
1. Go to Settings → API keys in your Contentful space
2. Create a new Content Management Token
3. Copy the token value

### 3. Test Locally

```bash
npm run dev
```

The webhook endpoint will be available at: `http://localhost:3000/api/webhook`

Test the health check:
```bash
curl http://localhost:3000/api/webhook
```

### 4. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/contentful-unpublish-scheduler)

Or via CLI:

```bash
npm install -g vercel
vercel
```

**Important**: Add all environment variables in your Vercel project settings.

### 5. Configure Contentful Webhook

1. In your Contentful space, go to **Settings → Webhooks**
2. Click **Add Webhook**
3. Configure:
   - **Name**: Unpublish Scheduler
   - **URL**: `https://your-deployment-url.vercel.app/api/webhook`
   - **Triggers**: Select only `Entry → Publish`
   - **Content type** (optional): Select specific content types if needed
   - **Headers** (optional): Add `X-Webhook-Secret: your_webhook_secret_here`
4. Save the webhook

## Configuration Options

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `CONTENTFUL_SPACE_ID` | Yes | - | Your Contentful space ID |
| `CONTENTFUL_ENVIRONMENT` | No | `master` | Environment to target |
| `CONTENTFUL_MANAGEMENT_TOKEN` | Yes | - | Management API token |
| `UNPUBLISH_OFFSET_DAYS` | No | `365` | Days until unpublish (from publish date) |
| `WEBHOOK_SECRET` | No | - | Optional webhook signature for security |

### Unpublish Offset Examples

- **30 days**: `UNPUBLISH_OFFSET_DAYS=30`
- **6 months**: `UNPUBLISH_OFFSET_DAYS=180`
- **1 year**: `UNPUBLISH_OFFSET_DAYS=365`
- **2 years**: `UNPUBLISH_OFFSET_DAYS=730`

## How It Works

1. An editor publishes an entry in Contentful
2. Contentful sends a webhook to your deployed service
3. The service calculates the unpublish date (publish date + offset)
4. The service uses the Management API to schedule the entry's unpublish
5. Contentful automatically unpublishes the entry at the scheduled time

## Monitoring

Check your deployment logs to monitor webhook processing:

**Vercel:**
```bash
vercel logs
```

**Successful webhook:**
```
📥 Webhook received: { entryId: 'abc123', contentTypeId: 'blogPost', ... }
📅 Scheduling unpublish: { entryId: 'abc123', unpublishAt: '2027-01-09T...' }
✅ Unpublish scheduled successfully
```

## Security Best Practices

1. **Use webhook secrets**: Set `WEBHOOK_SECRET` and verify signatures
2. **Restrict webhook triggers**: Only enable `Entry.publish` events
3. **Rotate tokens**: Regularly rotate your Management API token
4. **Monitor logs**: Watch for suspicious activity

## Troubleshooting

### Webhook not firing
- Verify the webhook URL is correct and publicly accessible
- Check webhook is enabled in Contentful
- Ensure `Entry → Publish` trigger is selected

### "Server configuration error"
- Verify all required environment variables are set
- Check Management API token has correct permissions

### Entry already has unpublish scheduled
- The service skips entries that already have an unpublish scheduled
- This is normal and prevents duplicate scheduling

## Support

This is an unofficial sample application provided as-is. For questions about:
- **The application itself**: Review the code or modify it for your needs
- **Contentful APIs**: Consult the [Contentful documentation](https://www.contentful.com/developers/docs/)
- **Your Contentful subscription**: Contact Contentful support through official channels

## License

This sample code is provided as-is without warranty. Use at your own risk.

---

**Built by Contentful Solutions Architecture Team**
