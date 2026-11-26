import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';
import { Appeal } from './models/Appeal.js';

const PORT = Number(process.env.PORT) || 3002;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5174';
const USE_MEMORY_STORE = process.env.USE_MEMORY_STORE === 'true';

const SEED_PROFILES = [
  {
    profileId: 'p-minh-anh',
    name: 'Minh Anh',
    age: 21,
    vibe: 'Matcha & Indie Vinyl',
    district: 'District 3, HCMC',
    bio: 'Weekend film-camera walks, zero small talk, strictly split the bill and debate React Router architectures over iced matcha.',
    tags: ['Film 35mm', 'Late-Night Phở', 'No Situationships'],
    accent: '#0f766e',
    initials: 'MA',
    compatibilityHint: 'High synergy on calm cafés & honest boundaries',
  },
  {
    profileId: 'p-gia-huy',
    name: 'Gia Huy',
    age: 22,
    vibe: 'Midnight Rooftop Acoustic',
    district: 'Thu Duc City',
    bio: 'CS senior who plays fingerstyle guitar, runs 5K around VNUHCM lake, and believes dating without drama is a superpower.',
    tags: ['Guitar', '5K Runner', 'Espresso Tonic'],
    accent: '#1d4ed8',
    initials: 'GH',
    compatibilityHint: 'Matches fast-paced weekend hangouts',
  },
  {
    profileId: 'p-thao-vy',
    name: 'Thao Vy',
    age: 20,
    vibe: 'Boardgame Strategist',
    district: 'Binh Thanh, HCMC',
    bio: 'Will beat you at Catan, recommend three obscure sci-fi novels, and never leave your message on read for 48 hours.',
    tags: ['Catan', 'Sci-Fi', 'Direct Communicator'],
    accent: '#9333ea',
    initials: 'TV',
    compatibilityHint: 'Strong match for structured thinkers',
  },
  {
    profileId: 'p-khanh-duy',
    name: 'Khanh Duy',
    age: 23,
    vibe: 'Street Food Cartographer',
    district: 'District 10, HCMC',
    bio: 'Maintaining a curated map of 47 hidden Bún Bò and Bánh Mì spots. Swipe right if you value punctuality and chili oil.',
    tags: ['Food Map', 'Cycling', 'Zero Ghosting'],
    accent: '#b45309',
    initials: 'KD',
    compatibilityHint: 'Best for spontaneous evening food tours',
  },
  {
    profileId: 'p-ngoc-han',
    name: 'Ngoc Han',
    age: 21,
    vibe: 'Museum & Espresso',
    district: 'District 1, HCMC',
    bio: 'Design-systems nerd who critiques typography on café menus. Looking for museum buddies with clear expectations.',
    tags: ['Typography', 'Art Gallery', 'Clear Boundaries'],
    accent: '#be123c',
    initials: 'NH',
    compatibilityHint: 'Great alignment on visual craft & calm talks',
  },
];

const SCORE_DELTA = {
  LIKE: 10,
  SUPER: 25,
  PASS: -5,
  UNDO: 0,
};

const memoryStore = {
  profiles: [...SEED_PROFILES],
  swipes: [],
  appeals: [],
};

let dbConnected = false;

async function initDatabase() {
  if (USE_MEMORY_STORE) {
    console.log('[server] Running with USE_MEMORY_STORE=true (in-memory verification mode)');
    return;
  }

  // Environment Variable Security Guard (Slide 32)
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI missing');
  }

  // Modern Mongoose 8 Connection Syntax — zero deprecated flags
  await mongoose.connect(process.env.MONGODB_URI);
  dbConnected = true;
  console.log('[server] Connected to MongoDB via Mongoose 8');

  const count = await Profile.countDocuments();
  if (count === 0) {
    await Profile.insertMany(SEED_PROFILES);
    console.log('[server] Seeded initial profiles into MongoDB');
  }
}

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    storage: dbConnected ? 'mongoose-8' : 'memory-fallback',
    timestamp: new Date().toISOString(),
  });
});

// Async/Await GET Endpoint (Optimized read via .lean())
app.get('/api/profiles', async (_req, res) => {
  try {
    if (dbConnected) {
      const profiles = await Profile.find().lean();
      return res.json(profiles);
    }
    return res.json(memoryStore.profiles);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/swipes', async (_req, res) => {
  try {
    if (dbConnected) {
      const swipes = await Swipe.find().sort({ timestamp: -1 }).lean();
      return res.json(swipes);
    }
    return res.json(memoryStore.swipes);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Async/Await POST Endpoint with payload validation, crypto.randomUUID(), and try/catch
app.post('/api/swipe', async (req, res) => {
  try {
    const { profileId, profileName, action } = req.body || {};
    if (!profileId || !profileName || !Object.hasOwn(SCORE_DELTA, action)) {
      return res.status(400).json({
        error: 'Invalid swipe payload. Required: profileId, profileName, action (LIKE | PASS | SUPER | UNDO).',
      });
    }

    const record = {
      swipeId: crypto.randomUUID(),
      profileId: String(profileId).trim(),
      profileName: String(profileName).trim(),
      action,
      scoreDelta: SCORE_DELTA[action],
      timestamp: new Date().toISOString(),
    };

    if (dbConnected) {
      const created = await Swipe.create(record);
      return res.status(201).json(created);
    }

    memoryStore.swipes.unshift(record);
    return res.status(201).json(record);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/appeals', async (_req, res) => {
  try {
    if (dbConnected) {
      const appeals = await Appeal.find().sort({ submittedAt: -1 }).lean();
      return res.json(appeals);
    }
    return res.json(memoryStore.appeals);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/appeals', async (req, res) => {
  try {
    const { playerId, appellantName, email, evidenceUrl, summary } = req.body || {};
    const validPlayers = new Set(['himass', 'tanvuu']);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !validPlayers.has(playerId) ||
      !appellantName?.trim() ||
      !emailPattern.test(email || '') ||
      !(evidenceUrl || '').startsWith('https://') ||
      (summary || '').trim().length < 20
    ) {
      return res.status(400).json({
        error: 'Invalid appeal payload. Check playerId, appellantName, email, https evidenceUrl, and summary (>= 20 chars).',
      });
    }

    const record = {
      appealId: crypto.randomUUID(),
      playerId,
      appellantName: appellantName.trim(),
      email: email.trim(),
      evidenceUrl: evidenceUrl.trim(),
      summary: summary.trim(),
      submittedAt: new Date().toISOString(),
    };

    if (dbConnected) {
      const created = await Appeal.create(record);
      return res.status(201).json(created);
    }

    memoryStore.appeals.unshift(record);
    return res.status(201).json(record);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[server] Express API listening on http://localhost:${PORT} (CORS: ${CLIENT_ORIGIN})`);
    });
  })
  .catch((err) => {
    console.error('[server] Failed to initialize:', err.message);
    process.exit(1);
  });
