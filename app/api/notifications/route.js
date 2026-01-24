import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// GET - Get notifications for a user
export async function GET(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await User.findOne({ clerkId });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const notifications = await Notification.find({ userId: clerkId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const totalUnread = await Notification.countDocuments({ userId: clerkId, read: false });
    const totalNotifications = await Notification.countDocuments({ userId: clerkId });

    return NextResponse.json({
      notifications,
      pagination: {
        page,
        limit,
        totalNotifications,
        totalPages: Math.ceil(totalNotifications / limit),
      },
      unreadCount: totalUnread,
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json({ error: 'Failed to get notifications' }, { status: 500 });
  }
}

// POST - Create a notification (internal use)
export async function POST(request) {
  try {
    await connectDB();
    const { userId, type, title, message, fromUserId, fromUsername, fromUserImage, relatedId, relatedType, link } = await request.json();

    if (!userId || !type || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const notification = new Notification({
      userId,
      type,
      title,
      message,
      fromUserId,
      fromUsername,
      fromUserImage,
      relatedId,
      relatedType,
      link,
    });

    await notification.save();

    return NextResponse.json({ success: true, notification });
  } catch (error) {
    console.error('Create notification error:', error);
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
  }
}

// PATCH - Mark notifications as read
export async function PATCH(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { notificationId, markAllRead } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (markAllRead) {
      await Notification.updateMany(
        { userId: clerkId, read: false },
        { read: true }
      );
      return NextResponse.json({ success: true, message: 'All notifications marked as read' });
    }

    if (notificationId) {
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId: clerkId },
        { read: true }
      );
      return NextResponse.json({ success: true, message: 'Notification marked as read' });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    console.error('Update notification error:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}
