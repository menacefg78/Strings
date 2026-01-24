import connectDB from '@/lib/db';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function POST(request) {
  try {
    await connectDB();
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetUserId, action } = await request.json();

    if (!targetUserId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find current user and target user in MongoDB
    let currentUser = await User.findOne({ clerkId: userId });
    let targetUser = await User.findOne({ clerkId: targetUserId });

    // If users don't exist in MongoDB, create them from Clerk data
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found. Please sync your profile first.' }, { status: 404 });
    }

    if (action === 'follow') {
      // Check if already following
      if (currentUser.following.includes(targetUser._id)) {
        return NextResponse.json({ error: 'Already following this user' }, { status: 400 });
      }

      // Add to following and update counts
      currentUser.following.push(targetUser._id);
      currentUser.followingCount = currentUser.following.length;
      await currentUser.save();

      if (targetUser) {
        targetUser.followers.push(currentUser._id);
        targetUser.followersCount = targetUser.followers.length;
        await targetUser.save();

        // Create notification for the target user
        try {
          await Notification.create({
            userId: targetUser.clerkId,
            type: 'follow',
            title: 'New Follower',
            message: `${currentUser.displayName || currentUser.username || 'Someone'} started following you`,
            fromUserId: currentUser.clerkId,
            fromUsername: currentUser.username || currentUser.displayName || 'User',
            fromUserImage: currentUser.profilePhoto,
            relatedId: currentUser._id.toString(),
            relatedType: 'user',
            link: `/profile/${currentUser.clerkId}`,
          });
        } catch (notifError) {
          console.error('Failed to create follow notification:', notifError);
        }
      }

      return NextResponse.json({
        success: true,
        action: 'followed',
        followingCount: currentUser.followingCount,
        followersCount: targetUser?.followersCount || 0
      });
    } else if (action === 'unfollow') {
      // Remove from following
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== targetUser._id.toString()
      );
      currentUser.followingCount = currentUser.following.length;
      await currentUser.save();

      if (targetUser) {
        targetUser.followers = targetUser.followers.filter(
          id => id.toString() !== currentUser._id.toString()
        );
        targetUser.followersCount = targetUser.followers.length;
        await targetUser.save();
      }

      return NextResponse.json({ 
        success: true, 
        action: 'unfollowed',
        followingCount: currentUser.followingCount,
        followersCount: targetUser?.followersCount || 0
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Follow error:', error);
    return NextResponse.json({ error: 'Failed to process follow action' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const user = await User.findOne({ clerkId: userId })
      .populate('followers', 'username displayName firstName lastName profilePhoto clerkId')
      .populate('following', 'username displayName firstName lastName profilePhoto clerkId');

    if (!user) {
      return NextResponse.json({ 
        followers: [], 
        following: [],
        followersCount: 0,
        followingCount: 0 
      });
    }

    return NextResponse.json({
      followers: user.followers || [],
      following: user.following || [],
      followersCount: user.followersCount || 0,
      followingCount: user.followingCount || 0
    });
  } catch (error) {
    console.error('Get follow data error:', error);
    return NextResponse.json({ error: 'Failed to get follow data' }, { status: 500 });
  }
}
