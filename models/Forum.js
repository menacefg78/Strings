import mongoose from 'mongoose';

const ForumSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  icon: {
    type: String,
  },
  customImage: {
    type: String,
    default: null,
  },
  gradient: {
    type: String,
  },
  members: [{
    clerkId: {
      type: String,
      required: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  messageCount: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: String,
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

ForumSchema.index({ slug: 1 });
ForumSchema.index({ 'members.clerkId': 1 });

export default mongoose.models.Forum || mongoose.model('Forum', ForumSchema);
