import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import Notification from '@/models/Notification';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// POST - Track a forum message and notify members
export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { forumSlug, messageContent, messageId } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!forumSlug || !messageContent) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get the current user's info
    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update forum message count
    const forum = await Forum.findOne({ slug: forumSlug });
    if (forum) {
      forum.messageCount += 1;
      await forum.save();

      // Notify all forum members except the sender
      const notifications = [];
      for (const member of forum.members) {
        if (member.clerkId !== clerkId) {
          notifications.push({
            userId: member.clerkId,
            type: 'forum_post',
            title: `New post in ${forum.title}`,
            message: `${currentUser.displayName || currentUser.username || 'Someone'} posted in ${forum.title}`,
            fromUserId: clerkId,
            fromUsername: currentUser.username || currentUser.displayName || 'User',
            fromUserImage: currentUser.profilePhoto,
            relatedId: forumSlug,
            relatedType: 'forum',
            link: `/forum/${forumSlug}`,
          });
        }
      }

      // Bulk create notifications
      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Message tracked and notifications sent',
      notifiedCount: forum ? forum.members.length - 1 : 0,
    });
  } catch (error) {
    console.error('Forum message notification error:', error);
    return NextResponse.json({ error: 'Failed to process forum message' }, { status: 500 });
  }
}
