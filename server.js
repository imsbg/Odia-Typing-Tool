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

  app.get('/api/transliterate', async (req, res) => {
    const word = String(req.query.word || '').trim();
    if (!word) {
      res.json({ suggestions: [] });
      return;
    }

    const localResult = getLocalOdiaSuggestions(word, 5);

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
            suggestions: merged.slice(0, 5),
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
