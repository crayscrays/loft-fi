import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.resolve('server/data');
const DATA_FILE = path.join(DATA_DIR, 'gameState.json');

app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}), 'utf-8');
  }
}

function readStateStore() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read game state store:', error);
    return {};
  }
}

function writeStateStore(store) {
  ensureStorage();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to persist game state store:', error);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/game-state/:userId', (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const store = readStateStore();
  const state = store[userId] ?? null;
  res.json({ state });
});

app.put('/api/game-state/:userId', (req, res) => {
  const { userId } = req.params;
  const state = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  if (!state || typeof state !== 'object') {
    return res.status(400).json({ error: 'Invalid game state payload' });
  }

  const store = readStateStore();
  store[userId] = state;
  writeStateStore(store);

  res.json({ status: 'saved' });
});

app.listen(PORT, () => {
  console.log(`Local game state server running at http://localhost:${PORT}`);
});
