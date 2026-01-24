import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { title, description, icon, gradient, customImage } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
    }

    // Create slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check if forum with this slug already exists
    const existingForum = await Forum.findOne({ slug });
    if (existingForum) {
      return NextResponse.json({ error: 'A forum with this name already exists' }, { status: 400 });
    }

    // Create the forum
    const forum = await Forum.create({
      slug,
      title,
      description,
      icon: icon || 'music-note',
      customImage: customImage || null,
      gradient: gradient || 'from-blue-600 to-cyan-600',
      members: [{ clerkId, isAdmin: true }],
      messageCount: 0,
    });

    return NextResponse.json({
      success: true,
      forum: {
        slug: forum.slug,
        title: forum.title,
        description: forum.description,
        icon: forum.icon,
        customImage: forum.customImage,
        gradient: forum.gradient,
        membersCount: forum.members.length,
        messageCount: forum.messageCount,
      }
    });
  } catch (error) {
    console.error('Create forum error:', error);
    return NextResponse.json({ error: 'Failed to create forum' }, { status: 500 });
  }
}
