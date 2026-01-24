import { StreamChat } from "stream-chat";
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { userId } = await auth();
    const { channelId, otherUserId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const serverClient = StreamChat.getInstance(
      process.env.NEXT_PUBLIC_STREAM_API_KEY,
      process.env.STREAM_API_SECRET
    );

    // Get or create the channel
    const channel = serverClient.channel('messaging', channelId, {
      members: [userId, otherUserId],
    });

    try {
      await channel.create();
    } catch (createError) {
      // Channel already exists, that's fine
      console.log('DM channel already exists, continuing...');
    }

    // Add both users as members
    await channel.addMembers([userId, otherUserId]);

    return NextResponse.json({ success: true, channelId });
  } catch (error) {
    console.error('Error setting up DM channel:', error);
    return NextResponse.json({ error: 'Failed to setup DM channel' }, { status: 500 });
  }
}
