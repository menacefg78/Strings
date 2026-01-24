import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// GET - Get all forums with member and message counts
export async function GET(request) {
  try {
    await connectDB();
    
    const forums = await Forum.find({}).sort({ title: 1 });
    
    // If no forums exist, initialize them from forumData
    if (forums.length === 0) {
      const { forumCategories } = await import('@/lib/forumData');
      
      for (const category of forumCategories) {
        await Forum.create({
          slug: category.slug,
          title: category.title,
          description: category.description,
          icon: category.icon,
          gradient: category.gradient,
          members: [],
          messageCount: 0,
        });
      }
      
      const newForums = await Forum.find({}).sort({ title: 1 });
      return NextResponse.json({ forums: newForums, initialized: true });
    }
    
    return NextResponse.json({ forums });
  } catch (error) {
    console.error('Get forums error:', error);
    return NextResponse.json({ error: 'Failed to get forums' }, { status: 500 });
  }
}

// POST - Join a forum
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

    let forum = await Forum.findOne({ slug: forumSlug });

    if (!forum) {
      // Create forum if it doesn't exist
      const { forumCategories } = await import('@/lib/forumData');
      const category = forumCategories.find(c => c.slug === forumSlug);
      
      if (!category) {
        return NextResponse.json({ error: 'Forum not found' }, { status: 404 });
      }

      forum = await Forum.create({
        slug: category.slug,
        title: category.title,
        description: category.description,
        icon: category.icon,
        gradient: category.gradient,
        members: [{ clerkId }],
        messageCount: 0,
      });
    } else {
      // Check if already a member
      const isMember = forum.members.some(m => m.clerkId === clerkId);
      
      if (!isMember) {
        forum.members.push({ clerkId });
        await forum.save();
      }
    }

    return NextResponse.json({ 
      success: true, 
      forum: {
        slug: forum.slug,
        title: forum.title,
        membersCount: forum.members.length,
        messageCount: forum.messageCount,
      }
    });
  } catch (error) {
    console.error('Join forum error:', error);
    return NextResponse.json({ error: 'Failed to join forum' }, { status: 500 });
  }
}
