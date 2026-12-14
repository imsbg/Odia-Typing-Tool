import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getLocalOdiaSuggestions } from './src/utils/odiaTransliterator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.use('/api/v1', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  const handleApiV1 = (req, res) => {
    const rawWord =
      typeof req.params.word === 'string' && req.params.word.length > 0
        ? req.params.word
        : String(req.query.word || '');
    const word = rawWord.trim();
    const limitParam = Number(req.query.limit);
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(Math.trunc(limitParam), 1), 15)
      : 10;

    if (!word) {
      res.json({
        name: 'Odia Typing Tool Instant Transliteration API',
        version: 'v1',
        endpoint: '/api/v1/{word}',
        example: '/api/v1/namaskara',
        dataset: '/data.json',
        poweredBy: 'Odia Bhasa App',
        appUrl: 'https://imsbg.github.io/odiabhasa/',
      });
      return;
    }

    const result = getLocalOdiaSuggestions(word, limit);
    res.json({
      input: word,
      output: result.suggestions[0] || '',
      suggestions: result.suggestions,
      source: result.source,
      poweredBy: 'Odia Bhasa App',
      appUrl: 'https://imsbg.github.io/odiabhasa/',
    });
  };

  app.get('/api/v1', handleApiV1);
  app.get('/api/v1/:word', handleApiV1);

  app.get('/data.json', (req, res, next) => {
    if ('import' in req.query || 'url' in req.query || 'raw' in req.query) {
      next();
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(path.join(__dirname, 'data.json'));
  });

  app.get('/api/transliterate', async (req, res) => {
    const word = String(req.query.word || '').trim();
    if (!word) {
      res.json({ suggestions: [] });
      return;
    }

    const localResult = getLocalOdiaSuggestions(word, 10);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1800);
      const upstreamUrl = `https://www.odiatyping.com/api/transliterate?word=${encodeURIComponent(word)}`;
      const response = await fetch(upstreamUrl, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'UtkalLipiOdiaTyping/2.0',
        },
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
          const merged = Array.from(
            new Set([...data.suggestions, ...localResult.suggestions])
          );
          res.json({
            suggestions: merged.slice(0, 10),
            source: 'odiatyping-api',
          });
          return;
        }
      }
    } catch {
      // Upstream timeout or offline — fall back cleanly to local JS engine
    }

    res.json({
      suggestions: localResult.suggestions,
      source: localResult.source,
    });
  });

  const docsPath = path.join(__dirname, 'docs');
  app.use('/docs', express.static(docsPath));
  app.use('/docs', (_req, res) => {
    res.status(404).sendFile(path.join(docsPath, '404.html'));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Utkal Lipi Odia Typing Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
