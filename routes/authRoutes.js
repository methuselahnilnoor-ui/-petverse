import bcrypt from 'bcryptjs';
import express from 'express';
import { protect } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js';
import { escapeRegex } from '../utils/regex.js';

const router = express.Router();
const BCRYPT_SALT_ROUNDS = 12;

/**
 * POST /api/auth/register
 * Create a new user account with a bcrypt-hashed password.
 */
router.post('/register', async (req, res, next) => {
  try {
    const username = (req.body.username || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const confirmPassword = req.body.confirmPassword;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required.' });
    }

    if (username.length < 3) {
      return res.status(400).json({ message: 'Username must be at least 3 characters.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must contain at least 6 characters.' });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const existingUser = await User.findOne({
      $or: [
        { email },
        { username: new RegExp(`^${escapeRegex(username)}$`, 'i') },
      ],
    });

    if (existingUser) {
      return res.status(409).json({ message: 'Username or email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await User.create({
      username,
      email,
      passwordHash,
      role: 'user',
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Account created successfully.',
      user: user.toSafeJSON(),
      token,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Username or email already exists.' });
    }
    return next(error);
  }
});

/**
 * POST /api/auth/login
 * Authenticate a user by username or email and return a signed JWT.
 */
router.post('/login', async (req, res, next) => {
  try {
    const rawIdentifier = (
      req.body.identifier ||
      req.body.username ||
      req.body.email ||
      ''
    ).trim();
    const password = req.body.password || '';

    if (!rawIdentifier || !password) {
      return res.status(400).json({ message: 'Username/email and password are required.' });
    }

    const user = await User.findOne({
      $or: [
        { email: rawIdentifier.toLowerCase() },
        { username: new RegExp(`^${escapeRegex(rawIdentifier)}$`, 'i') },
      ],
    }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.json({
      message: 'Logged in successfully.',
      user: user.toSafeJSON(),
      token,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/auth/logout
 * Clear the authentication cookie.
 */
router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true, message: 'Logged out successfully.' });
});

/**
 * GET /api/auth/me
 * Return the currently authenticated user's profile.
 */
router.get('/me', protect, (req, res) => {
  return res.json({ user: req.user.toSafeJSON() });
});

export default router;
