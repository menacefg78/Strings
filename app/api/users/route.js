import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createClerkClient } from '@clerk/backend';
import connectDB from '@/lib/db';
import User from '@/models/User';

// Demo users for fallback
const demoUsers = [
  {
    id: "demo1",
    firstName: "Alex",
    lastName: "Johnson",
    username: "alexmusic",
    imageUrl: null,
    bio: "Rock enthusiast and guitarist",
    favoriteGenres: ["Rock & Metal", "Indie & Alternative"],
    lastOnline: new Date().toISOString(),
  },
  {
    id: "demo2",
    firstName: "Sarah",
    lastName: "Chen",
    username: "sarahbeats",
    imageUrl: null,
    bio: "DJ and electronic music producer",
    favoriteGenres: ["Electronic & EDM", "Pop Music"],
    lastOnline: new Date().toISOString(),
  },
  {
    id: "demo3",
    firstName: "Marcus",
    lastName: "Williams",
    username: "marcushops",
    imageUrl: null,
    bio: "Hip hop head since the 90s",
    favoriteGenres: ["Hip Hop & Rap", "R&B & Soul"],
    lastOnline: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: "demo4",
    firstName: "Elena",
    lastName: "Rodriguez",
    username: "elenakpop",
    imageUrl: null,
    bio: "K-pop stan and J-pop lover",
    favoriteGenres: ["K-Pop & J-Pop", "Pop Music"],
    lastOnline: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "demo5",
    firstName: "James",
    lastName: "Brown",
    username: "jazzmaster",
    imageUrl: null,
    bio: "Jazz pianist and classical violinist",
    favoriteGenres: ["Jazz & Blues", "Classical & Orchestra"],
    lastOnline: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
];

export async function GET(request) {
  try {
    const { userId } = await auth();
    
    // Get search query and IDs from URL
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.toLowerCase() || '';
    const idsParam = searchParams.get('ids');

    // If fetching specific IDs
    if (idsParam) {
      const ids = idsParam.split(',');
      
      // Try to fetch from Clerk
      if (process.env.CLERK_SECRET_KEY) {
        try {
          const clerkClient = await createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
          
          const users = [];
          for (const id of ids) {
            try {
              const user = await clerkClient.users.getUser(id);
              users.push({
                id: user.id,
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                username: user.username || user.firstName || 'User',
                imageUrl: user.imageUrl,
                bio: user.publicMetadata?.bio || '',
                favoriteGenres: user.publicMetadata?.favoriteGenres || [],
                bannerUrl: user.bannerUrl || null,
                lastOnline: user.lastSignInAt ? new Date(user.lastSignInAt).toISOString() : null,
              });
            } catch (e) {
              console.warn(`Could not fetch user ${id}:`, e);
            }
          }
          
          // Try to fetch user data from MongoDB (bannerUrl, follow counts)
          try {
            await connectDB();
            for (const user of users) {
              const mongoUser = await User.findOne({ clerkId: user.id });
              if (mongoUser) {
                user.bannerUrl = mongoUser.bannerUrl || null;
                user.followersCount = mongoUser.followersCount || 0;
                user.followingCount = mongoUser.followingCount || 0;
              } else {
                user.bannerUrl = null;
                user.followersCount = 0;
                user.followingCount = 0;
              }
            }
          } catch (mongoError) {
            console.error('MongoDB error:', mongoError);
          }
          
          return NextResponse.json({ users });
        } catch (clerkError) {
          console.error('Clerk API error:', clerkError);
        }
      }
      
      // Fallback to demo users
      const users = demoUsers.filter(u => ids.includes(u.id));
      return NextResponse.json({ users });
    }

    let users = [];

    // Try to fetch from Clerk if authenticated
    if (userId && process.env.CLERK_SECRET_KEY) {
      try {
        const clerkClient = await createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
        
        const response = await clerkClient.users.getUserList({
          limit: 100,
        });

        users = response.data
          .filter(user => user.id !== userId)
          .map(user => ({
            id: user.id,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            username: user.username || user.firstName || 'User',
            imageUrl: user.imageUrl,
            bio: user.publicMetadata?.bio || '',
            favoriteGenres: user.publicMetadata?.favoriteGenres || [],
            bannerUrl: user.bannerUrl || null,
            lastOnline: user.lastSignInAt ? new Date(user.lastSignInAt).toISOString() : null,
            createdAt: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : null,
          }));
      } catch (clerkError) {
        console.error('Clerk API error, using demo users:', clerkError);
      }
    }

    // If no users from Clerk, use demo users
    if (users.length === 0) {
      users = [...demoUsers];
    }

    // Fetch user data from MongoDB (bannerUrl, follow counts)
    try {
      await connectDB();
      for (const user of users) {
        const mongoUser = await User.findOne({ clerkId: user.id });
        if (mongoUser) {
          user.bannerUrl = mongoUser.bannerUrl || null;
          user.followersCount = mongoUser.followersCount || 0;
          user.followingCount = mongoUser.followingCount || 0;
        } else {
          user.bannerUrl = null;
          user.followersCount = 0;
          user.followingCount = 0;
        }
      }
    } catch (mongoError) {
      console.error('MongoDB error:', mongoError);
    }

    // Filter by query (search by userId, name, username, bio, or genres)
    if (query) {
      users = users.filter(user => {
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        return (
          user.id?.toLowerCase().includes(query) ||
          user.username?.toLowerCase().includes(query) ||
          user.firstName?.toLowerCase().includes(query) ||
          user.lastName?.toLowerCase().includes(query) ||
          fullName.includes(query) ||
          user.bio?.toLowerCase().includes(query) ||
          user.favoriteGenres?.some(g => g.toLowerCase().includes(query))
        );
      });
    }

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    // Return demo users on error
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.toLowerCase() || '';
    let users = [...demoUsers];
    
    if (query) {
      users = users.filter(user => {
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        return (
          user.id?.toLowerCase().includes(query) ||
          user.username?.toLowerCase().includes(query) ||
          user.firstName?.toLowerCase().includes(query) ||
          user.lastName?.toLowerCase().includes(query) ||
          fullName.includes(query) ||
          user.bio?.toLowerCase().includes(query) ||
          user.favoriteGenres?.some(g => g.toLowerCase().includes(query))
        );
      });
    }
    
    return NextResponse.json({ users });
  }
}
