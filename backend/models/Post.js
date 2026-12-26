const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      default: '',
      trim: true,
    },
    userAvatar: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      default: '',
      trim: true,
    },
    userAvatar: {
      type: String,
      default: '',
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [600, 'Comment cannot exceed 600 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      default: '',
      trim: true,
    },
    userAvatar: {
      type: String,
      default: '',
      trim: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Post text cannot exceed 2000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    likes: {
      type: [likeSchema],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ 'likes.userId': 1 });

module.exports = mongoose.model('Post', postSchema);
