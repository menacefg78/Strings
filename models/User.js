import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  userId: {
    type: String,
    unique: true,
    index: true,
    default: () => 'user_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36),
  },
  clerkId: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
  },
  lastName: {
    type: String,
  },
  profilePhoto: {
    type: String,
  },
  bannerUrl: {
    type: String,
  },
  bio: {
    type: String,
    maxlength: 500,
  },
  favoriteGenres: [{
    type: String,
  }],
  favoriteArtists: [{
    type: String,
  }],
  playlists: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Playlist',
  }],
  friends: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  followersCount: {
    type: Number,
    default: 0,
  },
  followingCount: {
    type: Number,
    default: 0,
  },
  postsCount: {
    type: Number,
    default: 0,
  },
  online: {
    type: Boolean,
    default: false,
  },
  lastSeen: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field and set displayName before saving
UserSchema.pre('save', function() {
  this.updatedAt = Date.now();
  if (!this.displayName) {
    this.displayName = this.username;
  }
});

// Text index for search
UserSchema.index({ username: 'text', displayName: 'text', email: 'text' });

export default mongoose.models.User || mongoose.model('User', UserSchema);
