import connectDB from '@/lib/db';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

const CLERK_WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

export async function POST(request) {
  try {
    const body = await request.text();
    const headers = request.headers;

    // Verify webhook signature
    const signature = headers.get('clerk-signature');
    if (!signature || !CLERK_WEBHOOK_SECRET) {
      console.error('Missing Clerk signature or webhook secret');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify the webhook
    const isValid = verifyClerkWebhook(body, signature, CLERK_WEBHOOK_SECRET);
    if (!isValid) {
      console.error('Invalid Clerk webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);
    await connectDB();

    // Handle different webhook events
    switch (event.type) {
      case 'user.created':
      case 'user.updated': {
        const clerkUser = event.data;
        await syncUserFromClerk(clerkUser);
        console.log(`User synced: ${clerkUser.id}`);
        break;
      }
      case 'user.deleted': {
        const clerkUser = event.data;
        await User.deleteOne({ clerkId: clerkUser.id });
        console.log(`User deleted: ${clerkUser.id}`);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function syncUserFromClerk(clerkUser) {
  const emailAddresses = clerkUser.email_addresses || [];
  const primaryEmail = emailAddresses.find(e => e.id === clerkUser.primary_email_address_id);
  
  const userData = {
    clerkId: clerkUser.id,
    email: primaryEmail?.email_address || '',
    username: clerkUser.username || `user_${clerkUser.id.slice(0, 8)}`,
    displayName: clerkUser.first_name 
      ? `${clerkUser.first_name} ${clerkUser.last_name || ''}`.trim()
      : clerkUser.username || `User`,
    firstName: clerkUser.first_name || '',
    lastName: clerkUser.last_name || '',
    profilePhoto: clerkUser.image_url || '',
  };

  // Upsert user - create if doesn't exist, update if exists
  await User.findOneAndUpdate(
    { clerkId: clerkUser.id },
    userData,
    { upsert: true, new: true }
  );
}

function verifyClerkWebhook(body, signature, secret) {
  try {
    const [timestamp, signatureHash] = signature.split(',').reduce((acc, part) => {
      const [key, value] = part.split('=');
      acc[key] = value;
      return acc;
    }, {});

    const signedPayload = `${timestamp}.${body}`;
    const expectedHash = crypto
      .createHmac('sha256', secret)
      .update(signedPayload)
      .digest('hex');

    return signatureHash === expectedHash;
  } catch (error) {
    console.error('Webhook verification error:', error);
    return false;
  }
}
