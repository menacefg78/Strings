import connectDB from '@/lib/db';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 50;

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify user is part of the conversation
    const conversation = await Conversation.findOne({
      conversationId,
      participants: currentUser._id,
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Get messages with pagination
    const messages = await Message.find({ conversationId })
      .populate('senderId', 'userId username displayName profilePhoto')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Reverse to get chronological order
    const reversedMessages = messages.reverse();

    // Get total count for pagination
    const totalMessages = await Message.countDocuments({ conversationId });

    return NextResponse.json({
      messages: reversedMessages,
      pagination: {
        page,
        limit,
        totalMessages,
        totalPages: Math.ceil(totalMessages / limit),
      },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json({ error: 'Failed to get messages' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { conversationId, content, messageType, songData } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify conversation exists and user is a participant
    const conversation = await Conversation.findOne({
      conversationId,
      participants: currentUser._id,
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Get the other participant for the message
    const otherParticipantId = conversation.participants.find(
      (p) => p.toString() !== currentUser._id.toString()
    );

    // Create the message
    const message = new Message({
      senderId: currentUser._id,
      receiverId: otherParticipantId,
      conversationId,
      content,
      messageType: messageType || 'text',
      songData,
    });

    await message.save();

    // Update conversation's last message
    conversation.lastMessage = {
      content: content.substring(0, 100),
      senderId: currentUser._id,
      createdAt: new Date(),
    };

    // Increment unread count for other participant
    const otherUserId = otherParticipantId.toString();
    const currentUnread = conversation.unreadCount?.get(otherUserId) || 0;
    conversation.unreadCount.set(otherUserId, currentUnread + 1);

    await conversation.save();

    // Populate sender info
    await message.populate('senderId', 'userId username displayName profilePhoto');

    // Create notification for the other participant
    try {
      // First get the other participant's clerkId
      const otherUser = await User.findOne({ _id: otherParticipantId });
      if (otherUser && otherUser.clerkId) {
        const notification = new Notification({
          userId: otherUser.clerkId,
          type: 'message',
          title: 'New Message',
          message: content.substring(0, 100),
          fromUserId: currentUser.clerkId,
          fromUsername: currentUser.username || 'User',
          fromUserImage: currentUser.profilePhoto || null,
          relatedId: conversationId,
          relatedType: 'conversation',
          link: `/messages/${currentUser.clerkId}`,
        });
        await notification.save();
      }
    } catch (notifError) {
      console.error('Failed to create message notification:', notifError);
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
