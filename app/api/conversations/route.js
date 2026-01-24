import connectDB from '@/lib/db';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find user by clerkId
    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get all conversations for the user
    const conversations = await Conversation.find({
      participants: currentUser._id,
    })
      .populate('participants', 'userId username displayName profilePhoto')
      .sort({ updatedAt: -1 });

    // Format conversations for response
    const formattedConversations = conversations.map((conv) => {
      const otherParticipant = conv.participants.find(
        (p) => p._id.toString() !== currentUser._id.toString()
      );

      return {
        conversationId: conv.conversationId,
        participant: otherParticipant,
        lastMessage: conv.lastMessage,
        unreadCount: conv.unreadCount?.get(currentUser._id.toString()) || 0,
        updatedAt: conv.updatedAt,
      };
    });

    return NextResponse.json({ conversations: formattedConversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return NextResponse.json({ error: 'Failed to get conversations' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { participantUserId } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find both users
    const currentUser = await User.findOne({ clerkId });
    const otherUser = await User.findOne({ userId: participantUserId });

    if (!currentUser || !otherUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [currentUser._id, otherUser._id] },
      isGroup: false,
    }).populate('participants', 'userId username displayName profilePhoto');

    if (conversation) {
      return NextResponse.json({ conversation });
    }

    // Create new conversation
    conversation = new Conversation({
      participants: [currentUser._id, otherUser._id],
      participantIds: [currentUser.userId, otherUser.userId],
      createdBy: currentUser._id,
    });

    await conversation.save();

    // Populate and return
    await conversation.populate('participants', 'userId username displayName profilePhoto');

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}
