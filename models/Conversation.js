import mongoose from 'mongoose';

const ConversationSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }],
  participantIds: [{
    type: String,
    required: true,
  }],
  lastMessage: {
    content: String,
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdAt: Date,
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: {},
  },
  isGroup: {
    type: Boolean,
    default: false,
  },
  groupName: {
    type: String,
  },
  groupPhoto: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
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

// Update the updatedAt field and generate conversationId before saving
ConversationSchema.pre('save', function() {
  this.updatedAt = Date.now();
  if (!this.conversationId) {
    this.conversationId = 'conv_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }
});

// Index for finding conversations by participant
ConversationSchema.index({ participants: 1 });
ConversationSchema.index({ participantIds: 1 });

export default mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
