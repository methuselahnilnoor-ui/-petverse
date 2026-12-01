import express from 'express';
import { protect } from '../middleware/auth.js';
import { CommunityPost } from '../models/CommunityPost.js';

const router = express.Router();

/**
 * GET /api/community
 * List recent community posts from MongoDB.
 */
router.get('/', async (_req, res, next) => {
  try {
    const posts = await CommunityPost.find().sort({ createdAt: -1 }).limit(30);
    return res.json({ posts });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/community
 * Publish a new community post for the authenticated user.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const caption = (req.body.caption || '').trim();
    const petTag = (req.body.petTag || 'Pet Story').trim();
    const location = (req.body.location || 'T. Dasarahalli, Bengaluru').trim();
    const imageUrl = (req.body.imageUrl || '').trim();

    if (!caption) {
      return res.status(400).json({ message: 'Please write a caption before posting.' });
    }

    const post = await CommunityPost.create({
      author: req.user._id,
      authorUsername: req.user.username,
      caption,
      petTag,
      location,
      imageUrl,
    });

    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/community/:id/like
 * Toggle like on a community post for the authenticated user.
 */
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const userId = req.user._id.toString();
    const existingIndex = post.likes.findIndex((id) => id.toString() === userId);

    if (existingIndex >= 0) {
      post.likes.splice(existingIndex, 1);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    return res.json({ post });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/community/:id/comments
 * Add a comment to a community post.
 */
router.post('/:id/comments', protect, async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }

    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.comments.push({
      author: req.user._id,
      authorUsername: req.user.username,
      text,
    });

    await post.save();
    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/community/:id
 * Delete a community post owned by the user (or any post for admins).
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
});

export default router;
