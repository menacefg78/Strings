import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { forumSlug } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!forumSlug) {
      return NextResponse.json({ error: 'Missing forum slug' }, { status: 400 });
    }

    const forum = await Forum.findOne({ slug: forumSlug });
    
    if (!forum) {
      return NextResponse.json({ error: 'Forum not found' }, { status: 404 });
    }

    // Remove user from members
    forum.members = forum.members.filter(m => m.clerkId !== clerkId);
    await forum.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Leave forum error:', error);
    return NextResponse.json({ error: 'Failed to leave forum' }, { status: 500 });
  }
}
