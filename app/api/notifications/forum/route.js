import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import Forum from '@/models/Forum';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// POST - Create forum notifications for members
export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { forumSlug, forumTitle, messageContent, messageId, action } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!forumSlug) {
      return NextResponse.json({ error: 'Missing forum slug' }, { status: 400 });
    }

    // Get the current user's info
    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get the forum
    const forum = await Forum.findOne({ slug: forumSlug });
    if (!forum) {
      return NextResponse.json({ error: 'Forum not found' }, { status: 404 });
    }

    const notifications = [];

    // Handle different notification types
    if (action === 'join') {
      // Notify all existing members about the new join
      for (const member of forum.members) {
        if (member.clerkId !== clerkId) {
          notifications.push({
            userId: member.clerkId,
            type: 'forum_member',
            title: `New member in ${forumTitle}`,
            message: `${currentUser.displayName || currentUser.username || 'Someone'} joined ${forumTitle}`,
            fromUserId: clerkId,
            fromUsername: currentUser.username || currentUser.displayName || 'User',
            fromUserImage: currentUser.profilePhoto,
            relatedId: forumSlug,
            relatedType: 'forum',
            link: `/forum/${forumSlug}`,
          });
        }
      }
    } else if (messageContent) {
      // Notify all members about a new message
      for (const member of forum.members) {
        if (member.clerkId !== clerkId) {
          notifications.push({
            userId: member.clerkId,
            type: 'forum_post',
            title: `New post in ${forumTitle}`,
            message: `${currentUser.displayName || currentUser.username || 'Someone'}: ${messageContent.substring(0, 100)}`,
            fromUserId: clerkId,
            fromUsername: currentUser.username || currentUser.displayName || 'User',
            fromUserImage: currentUser.profilePhoto,
            relatedId: forumSlug,
            relatedType: 'forum',
            link: `/forum/${forumSlug}`,
          });
        }
      }
    }

    // Bulk create notifications
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    return NextResponse.json({
      success: true,
      message: 'Forum notification processed',
      notifiedCount: notifications.length,
    });
  } catch (error) {
    console.error('Forum notification error:', error);
    return NextResponse.json({ error: 'Failed to process forum notification' }, { status: 500 });
  }
}
