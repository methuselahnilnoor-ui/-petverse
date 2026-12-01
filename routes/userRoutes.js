import bcrypt from 'bcryptjs';
import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { Pet } from '../models/Pet.js';
import { User } from '../models/User.js';
import { escapeRegex } from '../utils/regex.js';

const router = express.Router();
const BCRYPT_SALT_ROUNDS = 12;

/**
 * GET /api/users/profile
 * Return the authenticated user's profile.
 */
router.get('/profile', protect, (req, res) => {
  return res.json({ user: req.user.toSafeJSON() });
});

/**
 * PUT /api/users/profile
 * Update the authenticated user's profile fields.
 */
router.put('/profile', protect, async (req, res, next) => {
  try {
    const nextUsername =
      req.body.username !== undefined ? String(req.body.username).trim() : req.user.username;

    if (nextUsername.length < 3 || nextUsername.length > 30) {
      return res.status(400).json({ message: 'Username must be between 3 and 30 characters.' });
    }

    if (nextUsername.toLowerCase() !== req.user.username.toLowerCase()) {
      const duplicate = await User.findOne({
        _id: { $ne: req.user._id },
        username: new RegExp(`^${escapeRegex(nextUsername)}$`, 'i'),
      });
      if (duplicate) {
        return res.status(409).json({ message: 'That username is already taken.' });
      }
    }

    req.user.username = nextUsername;
    if (req.body.bio !== undefined) req.user.bio = String(req.body.bio).trim();
    if (req.body.phone !== undefined) req.user.phone = String(req.body.phone).trim();
    if (req.body.location !== undefined) req.user.location = String(req.body.location).trim();
    if (req.body.avatar !== undefined) req.user.avatar = String(req.body.avatar).trim();

    await req.user.save();
    return res.json({ message: 'Profile updated successfully.', user: req.user.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
});

/**
 * PUT /api/users/password
 * Change password after verifying the user's current password.
 */
router.put('/password', protect, async (req, res, next) => {
  try {
    const currentPassword = req.body.currentPassword || '';
    const newPassword = req.body.newPassword || '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const userWithPassword = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await userWithPassword.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    userWithPassword.passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    await userWithPassword.save();

    return res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/users/favorites
 * Fetch all Pet documents saved in the authenticated user's favourites.
 */
router.get('/favorites', protect, async (req, res, next) => {
  try {
    const populatedUser = await User.findById(req.user._id).populate('favorites');
    const pets = (populatedUser?.favorites || []).filter(Boolean);
    return res.json({ favorites: pets });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/users/favorites/:petId
 * Toggle a pet in the user's persistent MongoDB favourites list and update pet likesCount.
 */
router.post('/favorites/:petId', protect, async (req, res, next) => {
  try {
    const { petId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(petId)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }

    const existingIndex = req.user.favorites.findIndex((id) => id.toString() === petId);
    let favorited = false;

    if (existingIndex >= 0) {
      req.user.favorites.splice(existingIndex, 1);
      pet.likesCount = Math.max(0, (pet.likesCount || 0) - 1);
      favorited = false;
    } else {
      req.user.favorites.push(pet._id);
      pet.likesCount = (pet.likesCount || 0) + 1;
      favorited = true;
    }

    await Promise.all([req.user.save(), pet.save()]);

    return res.json({
      favorited,
      favorites: req.user.favorites,
      pet,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
