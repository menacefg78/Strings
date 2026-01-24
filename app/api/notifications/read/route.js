import connectDB from '@/lib/db';
import Notification from '@/models/Notification';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// POST - Mark notifications as read for a conversation
export async function POST(request) {
  try {
    await connectDB();
    const { userId: clerkId } = await auth();
    const { conversationId } = await request.json();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!conversationId) {
      return NextResponse.json({ error: 'Missing conversationId' }, { status: 400 });
    }

    // Mark all notifications for this conversation as read
    const result = await Notification.updateMany(
      { 
        userId: clerkId, 
        relatedId: conversationId,
        relatedType: 'conversation',
        read: false 
      },
      { read: true }
    );

    return NextResponse.json({ 
      success: true, 
      markedCount: result.modifiedCount 
    });
  } catch (error) {
    console.error('Mark notifications read error:', error);
    return NextResponse.json({ error: 'Failed to mark notifications as read' }, { status: 500 });
  }
}
