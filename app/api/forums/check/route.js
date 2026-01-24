import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (!clerkId) {
      return NextResponse.json({ isMember: false });
    }

    if (!slug) {
      return NextResponse.json({ isMember: false });
    }

    const forum = await Forum.findOne({ slug });
    
    if (!forum) {
      return NextResponse.json({ isMember: false });
    }

    const isMember = forum.members.some(m => m.clerkId === clerkId);

    return NextResponse.json({ isMember });
  } catch (error) {
    console.error('Check membership error:', error);
    return NextResponse.json({ isMember: false });
  }
}
