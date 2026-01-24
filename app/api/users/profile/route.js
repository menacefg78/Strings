import connectDB from '@/lib/db';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    await connectDB();
    const { userId: authUserId } = await auth();
    const { searchParams } = new URL(request.url);
    const clerkId = searchParams.get('clerkId');

    // If clerkId is provided, fetch that user (for other users' profiles)
    if (clerkId) {
      const user = await User.findOne({ clerkId });
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({
        id: user._id,
        clerkId: user.clerkId,
        username: user.username,
        displayName: user.displayName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePhoto: user.profilePhoto || null,
        imageUrl: user.profilePhoto || null,
        bio: user.bio || '',
        bannerUrl: user.bannerUrl || null,
        favoriteGenres: user.favoriteGenres || [],
        followersCount: user.followersCount || 0,
        followingCount: user.followingCount || 0,
      });
    }

    // Otherwise, fetch the authenticated user's profile
    if (!authUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First try to get from MongoDB
    let user = await User.findOne({ clerkId: authUserId });
    console.log('API GET - found user:', user ? 'yes' : 'no');
    console.log('API GET - userId:', authUserId);

    // If not in MongoDB, create a new user document
    if (!user) {
      console.log('API GET - creating new user');
      user = await User.create({
        clerkId: authUserId,
        username: 'User',
        displayName: 'User',
        email: '',
      });
    }

    console.log('API GET - user.bannerUrl:', user.bannerUrl ? user.bannerUrl.substring(0, 100) + '...' : null);
    
    return NextResponse.json({
      id: user._id,
      clerkId: user.clerkId,
      username: user.username,
      displayName: user.displayName,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profilePhoto: user.profilePhoto || null,
      imageUrl: user.profilePhoto || null,
      bio: user.bio || '',
      bannerUrl: user.bannerUrl || null,
      favoriteGenres: user.favoriteGenres || [],
      followersCount: user.followersCount || 0,
      followingCount: user.followingCount || 0,
      postsCount: user.postsCount || 0,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json({ error: 'Failed to get profile' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { username, bio, favoriteGenres, profilePhoto, bannerUrl } = body;

    console.log('API PUT - received bannerUrl:', bannerUrl ? bannerUrl.substring(0, 100) + '...' : null);

    // Update or create user in MongoDB
    let user = await User.findOne({ clerkId: userId });

    console.log('API PUT - found user:', user ? 'yes' : 'no');
    console.log('API PUT - userId:', userId);
    console.log('API PUT - existing bannerUrl:', user?.bannerUrl ? user.bannerUrl.substring(0, 100) + '...' : null);

    if (!user) {
      console.log('API PUT - creating new user');
      user = await User.create({
        clerkId: userId,
        username: username || 'User',
        displayName: username || 'User',
        email: '',
      });
      console.log('API PUT - created new user');
    }

    // Update fields
    if (username) {
      user.username = username;
      user.displayName = username;
    }
    if (bio !== undefined) user.bio = bio;
    if (favoriteGenres) user.favoriteGenres = favoriteGenres;
    if (profilePhoto) {
      user.profilePhoto = profilePhoto;
      console.log('API PUT - saved profilePhoto');
    }
    if (bannerUrl) {
      user.bannerUrl = bannerUrl;
      console.log('API PUT - saved bannerUrl, length:', bannerUrl.length);
    }

    await user.save();
    console.log('API PUT - user saved, bannerUrl now:', user.bannerUrl ? user.bannerUrl.substring(0, 100) + '...' : null);

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        clerkId: user.clerkId,
        username: user.username,
        displayName: user.displayName,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePhoto: user.profilePhoto,
        imageUrl: user.profilePhoto,
        bio: user.bio,
        bannerUrl: user.bannerUrl,
        favoriteGenres: user.favoriteGenres,
        followersCount: user.followersCount,
        followingCount: user.followingCount,
        postsCount: user.postsCount || 0,
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
