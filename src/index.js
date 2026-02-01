import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';

import { getYouTubeConcurrentViewers } from './providers/youtube.js';
import { getKickViewers } from './providers/kick.js';
import { startTikTokLive } from './providers/tiktok.js';

import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = Number(process.env.PORT || 17563);

const state = {
  youtube: { viewers: 0, ok: false, err: null },
  kick:    { viewers: 0, ok: false, err: null },
  tiktok:  { viewers: 0, ok: false, err: null },
  total:   { viewers: 0 }
};

function computeTotal() {
  const y = Number(state.youtube.viewers || 0);
  const k = Number(state.kick.viewers || 0);
  const t = Number(state.tiktok.viewers || 0);
  state.total.viewers = y + k + t;
}

function broadcast() {
  computeTotal();
  const payload = JSON.stringify({ ...state, ts: Date.now() });
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(payload);
  }
}

// Static overlay (Windows-safe path)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const overlayDir = path.join(__dirname, 'overlay');

app.use('/overlay', express.static(overlayDir));
app.get('/overlay', (req, res) => res.sendFile(path.join(overlayDir, 'overlay.html')));
app.get('/', (req, res) => res.redirect('/overlay'));

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ ...state, ts: Date.now() }));
});

// Poll loops
async function pollYouTube() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const videoId = process.env.YOUTUBE_LIVE_VIDEO_ID;

  const r = await getYouTubeConcurrentViewers({ apiKey, videoId });
  state.youtube = r;
  broadcast();
}

async function pollKick() {
  const channel = process.env.KICK_CHANNEL;

  const r = await getKickViewers({ channel });
  state.kick = r;
  broadcast();
}

async function startTikTok() {
  const uniqueId = process.env.TIKTOK_UNIQUE_ID;

  // Start with default 0; status updates will set ok/err.
  state.tiktok.viewers = 0;
  state.tiktok.ok = false;
  state.tiktok.err = 'Not started';
  broadcast();

  return startTikTokLive({
    uniqueId,
    onViewers: (n) => {
      state.tiktok.viewers = Number(n) || 0;
      state.tiktok.ok = true;
      state.tiktok.err = null;
      broadcast();
    },
    onStatus: ({ ok, err }) => {
      state.tiktok.ok = !!ok;
      state.tiktok.err = err;
      broadcast();
    }
  });
}

server.listen(PORT, async () => {
  console.log(`Overlay URL: http://localhost:${PORT}/overlay`);
  console.log(`WebSocket:   ws://localhost:${PORT}/ws`);

  // Initial
  pollYouTube();
  pollKick();

  // Intervals
  setInterval(pollYouTube, 12_000);
  setInterval(pollKick, 8_000);

  // TikTok (optional)
  await startTikTok();
});
