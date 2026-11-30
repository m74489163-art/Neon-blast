import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set([
  'Puck',
  'Kore',
  'Fenrir',
  'Charon',
  'Zephyr',
]);

const DEFAULT_STYLE =
  'Energetic, crisp arcade puzzle game announcer, upbeat and clear.';

const voiceCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 60;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/voice', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const rawVoice =
      typeof req.body?.voiceName === 'string' ? req.body.voiceName.trim() : 'Puck';
    const rawStyle =
      typeof req.body?.style === 'string' && req.body.style.trim()
        ? req.body.style.trim().slice(0, 120)
        : DEFAULT_STYLE;

    if (!rawText) {
      res.status(400).json({ error: 'Voice text is required.' });
      return;
    }

    const text = rawText.slice(0, 160);
    const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Puck';
    const cacheKey = `${voiceName}::${rawStyle}::${text}`;

    const cached = voiceCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: rawStyle,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice: voiceName,
            },
          ],
        },
      });

      const audio = interaction.output_audio;
      const base64Audio = audio?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'No audio data returned by the voice model.',
        });
        return;
      }

      if (voiceCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = voiceCache.keys().next().value;
        if (oldestKey) voiceCache.delete(oldestKey);
      }
      voiceCache.set(cacheKey, base64Audio);

      res.json({
        audioBase64: base64Audio,
        mimeType: audio?.mime_type || 'audio/wav',
        cached: false,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate voice audio.';
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? ((err as { status: number }).status >= 400
              ? (err as { status: number }).status
              : 500)
          : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Neon Blast server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
