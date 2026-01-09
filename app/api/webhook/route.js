import { createClient } from 'contentful-management';
import { NextResponse } from 'next/server';

const SPACE_ID = process.env.CONTENTFUL_SPACE_ID;
const ENVIRONMENT_ID = process.env.CONTENTFUL_ENVIRONMENT || 'master';
const ACCESS_TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const UNPUBLISH_OFFSET_DAYS = parseInt(process.env.UNPUBLISH_OFFSET_DAYS || '365', 10);
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

/**
 * Calculate unpublish date from a given date
 */
function calculateUnpublishDate(fromDate, offsetDays) {
  const unpublishDate = new Date(fromDate);
  unpublishDate.setDate(unpublishDate.getDate() + offsetDays);
  return unpublishDate;
}

/**
 * Verify webhook authenticity (optional but recommended)
 */
function verifyWebhook(request) {
  if (!WEBHOOK_SECRET) {
    return true; // Skip verification if no secret is set
  }

  const signature = request.headers.get('x-contentful-webhook-signature');
  // In production, implement proper HMAC verification
  // For now, we'll do a simple check
  return signature === WEBHOOK_SECRET;
}

export async function POST(request) {
  try {
    // Verify webhook
    if (!verifyWebhook(request)) {
      console.error('❌ Invalid webhook signature');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Validate environment variables
    if (!SPACE_ID || !ACCESS_TOKEN) {
      console.error('❌ Missing required environment variables');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    const payload = await request.json();

    // Extract entry information from webhook payload
    const entryId = payload.sys?.id;
    const contentTypeId = payload.sys?.contentType?.sys?.id;
    const spaceId = payload.sys?.space?.sys?.id;
    const environmentId = payload.sys?.environment?.sys?.id || ENVIRONMENT_ID;

    console.log('📥 Webhook received:', {
      entryId,
      contentTypeId,
      spaceId,
      environmentId,
    });

    // Verify this is for our space
    if (spaceId !== SPACE_ID) {
      console.log('⚠️  Webhook for different space, ignoring');
      return NextResponse.json({ message: 'Ignored: different space' });
    }

    // Only process Entry.publish events
    const topic = request.headers.get('x-contentful-topic');
    if (topic !== 'ContentManagement.Entry.publish') {
      console.log(`⚠️  Ignoring event: ${topic}`);
      return NextResponse.json({ message: 'Ignored: not a publish event' });
    }

    // Create Contentful client
    const client = createClient({ accessToken: ACCESS_TOKEN });
    const space = await client.getSpace(SPACE_ID);
    const environment = await space.getEnvironment(environmentId);

    // Get the entry
    const entry = await environment.getEntry(entryId);

    // Check if entry already has an unpublish scheduled
    if (entry.sys.scheduledActions?.length > 0) {
      const hasUnpublish = entry.sys.scheduledActions.some(
        action => action.action === 'unpublish'
      );
      if (hasUnpublish) {
        console.log('✅ Entry already has unpublish scheduled, skipping');
        return NextResponse.json({
          message: 'Entry already has unpublish scheduled',
          entryId,
        });
      }
    }

    // Calculate unpublish date
    const publishedDate = new Date(entry.sys.publishedAt || entry.sys.updatedAt);
    const unpublishDate = calculateUnpublishDate(publishedDate, UNPUBLISH_OFFSET_DAYS);

    console.log('📅 Scheduling unpublish:', {
      entryId,
      publishedAt: publishedDate.toISOString(),
      unpublishAt: unpublishDate.toISOString(),
      offsetDays: UNPUBLISH_OFFSET_DAYS,
    });

    // Schedule unpublish
    await entry.unpublish({
      scheduledFor: unpublishDate.toISOString(),
    });

    console.log('✅ Unpublish scheduled successfully');

    return NextResponse.json({
      success: true,
      entryId,
      contentType: contentTypeId,
      unpublishDate: unpublishDate.toISOString(),
      message: `Unpublish scheduled for ${UNPUBLISH_OFFSET_DAYS} days from publish date`,
    });

  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error.message,
      },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'contentful-unpublish-scheduler',
    version: '1.0.0',
  });
}
