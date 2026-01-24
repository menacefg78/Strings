import { StreamChat } from "stream-chat";
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { userId } = await auth();
    const { forumSlug, forumTitle } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const serverClient = StreamChat.getInstance(
      process.env.NEXT_PUBLIC_STREAM_API_KEY,
      process.env.STREAM_API_SECRET
    );

    // Create or get the channel
    const channel = serverClient.channel('messaging', forumSlug, {
      name: forumTitle,
      // Make channel accessible to all authenticated users
      invite: 'none',
    });

    try {
      // Try to create the channel (will fail if exists, which is fine)
      await channel.create();
    } catch (createError) {
      // Channel already exists, that's fine
      console.log('Channel already exists, continuing...');
    }

    // Add current user as member so they can access the channel
    await channel.addMembers([userId]);

    return NextResponse.json({ success: true, channelId: forumSlug });
  } catch (error) {
    console.error('Error setting up channel:', error);
    return NextResponse.json({ error: 'Failed to setup channel' }, { status: 500 });
  }
}
