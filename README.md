# Music Chat Application

A real-time music social platform built with Next.js, featuring forums, direct messaging, and notifications.

## Features

### 🎵 Music Forums
- Create and join genre-specific forums
- Real-time chat using Stream Chat
- Custom forum images
- Join/leave forums with notifications
- @mention support in messages
- Share forum links

### 💬 Direct Messaging
- Real-time private conversations
- Unread message indicators
- Message history with timestamps

### 🔔 Notifications
- Follow notifications
- Message notifications
- Forum join notifications
- Forum post notifications
- Polling every 30 seconds for updates

### 👤 User Profiles
- Follow/unfollow users
- View followers and following lists
- Profile customization

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes, MongoDB with Mongoose
- **Authentication**: Clerk
- **Real-time Chat**: Stream Chat
- **Database**: MongoDB

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB connection string
- Clerk account (for authentication)
- Stream Chat account (for real-time messaging)

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Stream Chat
NEXT_PUBLIC_STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
```

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd chat
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
chat/
├── app/
│   ├── api/
│   │   ├── conversations/    # Conversation API routes
│   │   ├── forums/           # Forum API routes
│   │   ├── messages/         # Message API routes
│   │   ├── notifications/    # Notification API routes
│   │   ├── stream-*/         # Stream Chat API routes
│   │   └── users/            # User API routes
│   ├── forum/[slug]/         # Individual forum page
│   ├── forums/               # Forums list page
│   ├── messages/             # Messages pages
│   ├── profile/              # Profile pages
│   └── users/                # Users list page
├── components/
│   ├── ChatForum.js          # Forum chat component
│   ├── Navbar.js             # Navigation component
│   ├── notifications/        # Notification components
│   └── profile/              # Profile components
├── lib/
│   ├── db.js                 # MongoDB connection
│   ├── forumData.js          # Forum categories data
│   └── utils.js              # Utility functions
├── models/
│   ├── Conversation.js       # Conversation model
│   ├── Forum.js              # Forum model
│   ├── Message.js            # Message model
│   ├── Notification.js       # Notification model
│   ├── Playlist.js           # Playlist model
│   └── User.js               # User model
└── plans/
    └── implementation-plan.md
```

## API Routes

### Forums
- `GET /api/forums` - Get all forums
- `POST /api/forums` - Join a forum
- `POST /api/forums/create` - Create a new forum
- `POST /api/forums/leave` - Leave a forum
- `GET /api/forums/check` - Check forum membership

### Messages
- `GET /api/messages` - Get messages
- `POST /api/messages` - Send a message
- `POST /api/messages/read` - Mark messages as read

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications` - Create notification
- `PATCH /api/notifications` - Mark notifications as read
- `POST /api/notifications/forum` - Forum notifications

### Users
- `GET /api/users` - Get users
- `POST /api/users/follow` - Follow/unfollow user
- `GET /api/users/profile` - Get user profile

## Key Features Implementation

### Notifications System
Notifications are stored in MongoDB and include:
- `follow`: When someone follows you
- `message`: When you receive a direct message
- `forum_post`: When someone posts in a forum you joined
- `forum_join`: When someone joins a forum

### Real-time Updates
- Stream Chat for instant messaging
- Polling every 30 seconds for notifications
- Focus and visibility event listeners for message refresh

### Forum Customization
- Choose from preset icons or upload custom image URL
- Select from gradient color themes
- Set forum name and description

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
