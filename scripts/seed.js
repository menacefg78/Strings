import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

// Load .env.local from the project root
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI not found in .env.local');
  process.exit(1);
}

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Conversation.deleteMany({});
    await Message.deleteMany({});

    // Create test users
    console.log('Creating test users...');
    const testUsers = [
      {
        userId: 'user_alice123',
        clerkId: 'clerk_alice_test',
        email: 'alice@example.com',
        username: 'alice_music',
        displayName: 'Alice Johnson',
        firstName: 'Alice',
        lastName: 'Johnson',
        bio: 'Music lover and playlist creator',
        favoriteGenres: ['Rock', 'Indie', 'Pop'],
        favoriteArtists: ['The Beatles', 'Coldplay', 'Arctic Monkeys'],
        online: true,
      },
      {
        userId: 'user_bob456',
        clerkId: 'clerk_bob_test',
        email: 'bob@example.com',
        username: 'bob_beats',
        displayName: 'Bob Smith',
        firstName: 'Bob',
        lastName: 'Smith',
        bio: 'DJ and electronic music enthusiast',
        favoriteGenres: ['Electronic', 'House', 'Techno'],
        favoriteArtists: ['Daft Punk', 'Deadmau5', 'Calvin Harris'],
        online: false,
      },
      {
        userId: 'user_charlie789',
        clerkId: 'clerk_charlie_test',
        email: 'charlie@example.com',
        username: 'charlie_jazz',
        displayName: 'Charlie Brown',
        firstName: 'Charlie',
        lastName: 'Brown',
        bio: 'Jazz pianist and composer',
        favoriteGenres: ['Jazz', 'Blues', 'Soul'],
        favoriteArtists: ['Miles Davis', 'John Coltrane', 'Herbie Hancock'],
        online: true,
      },
    ];

    const createdUsers = await User.insertMany(testUsers);
    console.log(`Created ${createdUsers.length} test users`);

    // Create a conversation between Alice and Bob
    console.log('Creating conversation...');
    const alice = createdUsers[0];
    const bob = createdUsers[1];
    const charlie = createdUsers[2];

    const conversation = new Conversation({
      conversationId: 'conv_alice_bob',
      participants: [alice._id, bob._id],
      participantIds: [alice.userId, bob.userId],
      lastMessage: {
        content: 'Hey Bob, check out this new playlist!',
        senderId: alice._id,
        createdAt: new Date(),
      },
    });
    await conversation.save();
    console.log('Created conversation between Alice and Bob');

    // Create some messages
    console.log('Creating messages...');
    const messages = [
      {
        senderId: alice._id,
        receiverId: bob._id,
        conversationId: 'conv_alice_bob',
        content: 'Hey Bob, what are you listening to today?',
        messageType: 'text',
        read: true,
      },
      {
        senderId: bob._id,
        receiverId: alice._id,
        conversationId: 'conv_alice_bob',
        content: 'Just discovered some amazing techno tracks! You should check them out.',
        messageType: 'text',
        read: true,
      },
      {
        senderId: alice._id,
        receiverId: bob._id,
        conversationId: 'conv_alice_bob',
        content: 'Sounds great! Share your playlist with me.',
        messageType: 'text',
        read: true,
      },
      {
        senderId: bob._id,
        receiverId: alice._id,
        conversationId: 'conv_alice_bob',
        content: 'Hey Alice, check out this new playlist!',
        messageType: 'text',
        read: false,
      },
    ];

    await Message.insertMany(messages);
    console.log('Created 4 test messages');

    // Update conversation last message
    conversation.lastMessage = {
      content: 'Hey Alice, check out this new playlist!',
      senderId: bob._id,
      createdAt: new Date(),
    };
    conversation.unreadCount.set(bob._id.toString(), 0);
    conversation.unreadCount.set(alice._id.toString(), 1);
    await conversation.save();

    console.log('\n✅ Seed completed successfully!');
    console.log('\nTest users created:');
    console.log('- Alice (user_alice123) - alice@example.com');
    console.log('- Bob (user_bob456) - bob@example.com');
    console.log('- Charlie (user_charlie789) - charlie@example.com');
    console.log('\nYou can now search for users and start conversations!');
    console.log('\nTo test the APIs:');
    console.log('- Search users: GET /api/users/search?q=alice');
    console.log('- Get conversations: GET /api/conversations');
    console.log('- Get messages: GET /api/messages?conversationId=conv_alice_bob');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
