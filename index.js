import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import adoptionRoutes from './routes/adoptionRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import communityRoutes from './routes/communityRoutes.js';
import lostFoundRoutes from './routes/lostFoundRoutes.js';
import petRoutes from './routes/petRoutes.js';
import uploadRoutes, { UPLOADS_DIR } from './routes/uploadRoutes.js';
import userRoutes from './routes/userRoutes.js';
import vetRoutes from './routes/vetRoutes.js';
import { seedInitialLostFound } from './utils/seedLostFound.js';
import { seedInitialPets } from './utils/seedPets.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED_ORIGINS = Array.from(
  new Set([
    ...(process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    ...(process.env.RENDER_EXTERNAL_URL ? [process.env.RENDER_EXTERNAL_URL.trim()] : []),
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
  ])
);

app.set('trust proxy', 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(UPLOADS_DIR));

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Health check endpoint reporting live Express and MongoDB status.
 */
app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    ok: readyState === 1,
    service: 'PetVerse API',
    database: DB_STATES[readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/users', userRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/vets', vetRoutes);

const CLIENT_DIST_DIR = path.resolve(__dirname, '../../client/dist');
const shouldServeClient =
  (process.env.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true') &&
  fs.existsSync(CLIENT_DIST_DIR);

if (shouldServeClient) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ message: messages[0] || 'Validation failed.' });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ message: 'Internal server error.' });
});

async function startServer() {
  try {
    await connectDB();
    await seedInitialPets();
    await seedInitialLostFound();
    app.listen(PORT, () => {
      console.log(`PetVerse server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start PetVerse server:', error.message);
    process.exit(1);
  }
}

startServer();
