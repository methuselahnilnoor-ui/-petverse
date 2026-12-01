import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'petverse_token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is missing in server/.env');
  }
  return secret;
}

/**
 * Sign a short-payload JWT identifying the authenticated user.
 */
export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Verify and decode a JWT string.
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  const sameSite = process.env.COOKIE_SAME_SITE || 'lax';
  return {
    httpOnly: true,
    sameSite,
    secure: isProd || sameSite === 'none',
    maxAge: SEVEN_DAYS_MS,
  };
}

/**
 * Attach the auth JWT as an httpOnly cookie on the response.
 */
export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

/**
 * Remove the auth JWT cookie on logout.
 */
export function clearAuthCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const sameSite = process.env.COOKIE_SAME_SITE || 'lax';
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite,
    secure: isProd || sameSite === 'none',
  });
}
