import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorUsername: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [300, 'Comment cannot exceed 300 characters'],
    },
  },
  { timestamps: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorUsername: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      required: [true, 'Post caption is required'],
      trim: true,
      maxlength: [600, 'Caption cannot exceed 600 characters'],
    },
    petTag: {
      type: String,
      default: 'Pet Story',
      trim: true,
      maxlength: 40,
    },
    location: {
      type: String,
      default: 'T. Dasarahalli, Bengaluru',
      trim: true,
      maxlength: 80,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    comments: [commentSchema],
  },
  { timestamps: true }
);

export const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
