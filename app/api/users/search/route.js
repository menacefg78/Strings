import connectDB from '@/lib/db';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const currentUserId = searchParams.get('userId');

    if (!query || query.length < 2) {
      return NextResponse.json({ users: [] });
    }

    // Find users matching the query (search by username, displayName, or email)
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { displayName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { userId: query },
      ],
      userId: { $ne: currentUserId }, // Exclude current user
    })
      .select('userId username displayName firstName lastName profilePhoto')
      .limit(10);

    return NextResponse.json({ users });
  } catch (error) {
    console.error('User search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
