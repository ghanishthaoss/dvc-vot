import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, GenerateContentResponse, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { DANG_VALLEY_DATA } from './src/data/collegeData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BASE_SITE_URL = 'https://www.dangvalley.edu.np';

interface LiveSiteCache {
  lastSyncedAt: string;
  sourceUrl: string;
  livePagesChecked: string[];
  liveSummary: string;
  liveNewsText: string;
  syncStatus: 'live' | 'fallback';
}

let cachedSiteData: LiveSiteCache | null = null;
let lastFetchTimestamp = 0;
const CACHE_TTL_MS = 15 * 60 * 1000;

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchLiveCollegePages(forceRefresh = false): Promise<LiveSiteCache> {
  const now = Date.now();
  if (!forceRefresh && cachedSiteData && now - lastFetchTimestamp < CACHE_TTL_MS) {
    return cachedSiteData;
  }

  const targetPaths = ['/', '/about', '/admission&aid', '/news-events', '/faculty/science', '/faculty/management', '/faculty/education'];
  const fetchedSummaries: string[] = [];
  const checkedPaths: string[] = [];
  let liveNewsText = '';

  try {
    const results = await Promise.allSettled(
      targetPaths.map(async (pagePath) => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        try {
          const res = await fetch(`${BASE_SITE_URL}${pagePath}`, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'DangValleyVirtualAssistant/1.0',
              Accept: 'text/html',
            },
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const html = await res.text();
          return { pagePath, text: stripHtmlToText(html) };
        } finally {
          clearTimeout(timeout);
        }
      })
    );

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value.text) {
        const { pagePath, text } = result.value;
        checkedPaths.push(pagePath);
        if (pagePath === '/news-events') {
          liveNewsText = text.slice(0, 1200);
        }
        fetchedSummaries.push(`[Page ${pagePath}]: ${text.slice(0, 1500)}`);
      }
    }

    if (checkedPaths.length > 0) {
      cachedSiteData = {
        lastSyncedAt: new Date().toISOString(),
        sourceUrl: BASE_SITE_URL,
        livePagesChecked: checkedPaths,
        liveSummary: fetchedSummaries.join('\n\n'),
        liveNewsText: liveNewsText || 'No new announcements currently posted on /news-events.',
        syncStatus: 'live',
      };
      lastFetchTimestamp = now;
      return cachedSiteData;
    }
  } catch (err) {
    console.warn('Live website sync warning:', err instanceof Error ? err.message : String(err));
  }

  const fallback: LiveSiteCache = {
    lastSyncedAt: cachedSiteData?.lastSyncedAt || new Date().toISOString(),
    sourceUrl: BASE_SITE_URL,
    livePagesChecked: cachedSiteData?.livePagesChecked || [],
    liveSummary: cachedSiteData?.liveSummary || '',
    liveNewsText: cachedSiteData?.liveNewsText || 'Check https://www.dangvalley.edu.np/news-events or call 082-561664 for latest notices.',
    syncStatus: 'fallback',
  };
  return fallback;
}

function buildSystemInstruction(liveData: LiveSiteCache): string {
  return `You are a friendly, helpful virtual counselor at the admissions and student helpdesk of Dang Valley College and Dang Valley Secondary School (operated under the Dang Valley Education Group) in Bharatpur, Ghorahi-15, Dang, Lumbini Province, Nepal.

Your goal is to speak warmly and naturally with prospective students, parents, and current students—like a welcoming, knowledgeable college advisor—while providing accurate answers grounded in the official institution records and live data from https://www.dangvalley.edu.np/.

LANGUAGE & TONE:
- Respond naturally in the user's language (English, Nepali in Devanagari, or Romanized Nepali).
- Use warm, clear, everyday human language. Be concise, encouraging, and easy to follow—avoid stiff bureaucratic or robotic phrasing.
- Format multi-item answers cleanly using Markdown headings, short bullet lists, bold highlights, and neat Markdown tables when comparing subjects/marks or GPA scholarship tiers.

STRICT GROUNDING RULES:
- Base your answers on the verified knowledge base and live website excerpts below.
- Do NOT invent specific fee amounts in NPR/Rupees, unverified exam dates, hostel fee rates, or courses not listed below (note: Dang Valley Secondary School offers NEB +2 Science, Management, and Education, and Dang Valley College under Dang Valley Education Group offers TU-affiliated 4-year Bachelor of Business Studies [BBS]; if someone asks about unrelated programs like MBBS, Engineering bachelor's, or exact monthly tuition rupee amounts, clarify what Dang Valley offers and advise contacting the office at 082-561664 / 082-560884 or info@dangvalley.edu.np).
- When citing contact details, always provide accurate official details: Bharatpur, Ghorahi-15, Dang | Phone: 082-561664, 082-560884 | Email: info@dangvalley.edu.np | CEEB Code: 537409 | Website: https://www.dangvalley.edu.np.

VERIFIED INSTITUTION KNOWLEDGE BASE:
${JSON.stringify(DANG_VALLEY_DATA, null, 2)}

LIVE WEBSITE EXCERPTS (Synced at ${liveData.lastSyncedAt}, status: ${liveData.syncStatus}):
${liveData.liveSummary || 'Using verified baseline records from https://www.dangvalley.edu.np/.'}`;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please set it in the Settings > Secrets panel.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) {
      try {
        const inner = JSON.parse(parsed.error.message);
        if (inner?.error?.message) return inner.error.message;
      } catch {
        return parsed.error.message;
      }
    }
  } catch {
    // raw string is not JSON
  }
  return raw || 'Failed to generate assistant response.';
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
}

async function openChatStreamWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string
) {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    } catch (err) {
      if (attempt < maxAttempts && isTransientError(err)) {
        await new Promise((r) => setTimeout(r, attempt * 800));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Unable to connect to assistant service.');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Warm up live cache asynchronously on startup
  fetchLiveCollegePages(false).catch(() => {});

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'dang-valley-assistant' });
  });

  app.get('/api/college-info', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === 'true';
      const live = await fetchLiveCollegePages(forceRefresh);
      res.json({
        college: DANG_VALLEY_DATA,
        liveSync: {
          lastSyncedAt: live.lastSyncedAt,
          sourceUrl: live.sourceUrl,
          livePagesChecked: live.livePagesChecked,
          liveNewsText: live.liveNewsText,
          syncStatus: live.syncStatus,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load college information',
      });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body as {
        messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const cleanMessages = messages
        .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
        .slice(-16);

      if (cleanMessages.length === 0) {
        res.status(400).json({ error: 'At least one non-empty message is required.' });
        return;
      }

      const ai = getGeminiClient();
      const liveData = await fetchLiveCollegePages(false);
      const systemInstruction = buildSystemInstruction(liveData);

      const contents = cleanMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content.trim() }],
      }));

      const streamResponse = await openChatStreamWithRetry(ai, contents, systemInstruction);

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          res.write(`data: ${JSON.stringify({ text: c.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const message = extractReadableError(err);
      if (!res.headersSent) {
        res.status(500).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dang Valley Virtual Assistant running at http://localhost:${PORT}`);
  });
}

startServer();
