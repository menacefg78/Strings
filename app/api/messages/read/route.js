import connectDB from '@/lib/db';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { conversationId } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Mark all messages in the conversation as read
    await Message.updateMany(
      {
        conversationId,
        receiverId: currentUser._id,
        read: false,
      },
      { read: true }
    );

    // Reset unread count for current user
    await Conversation.findOneAndUpdate(
      { conversationId },
      { [`unreadCount.${currentUser._id}`]: 0 }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Mark messages read error:', error);
    return NextResponse.json({ error: 'Failed to mark messages as read' }, { status: 500 });
  }
}
