import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ClientRole = 'teacher' | 'child';

interface ClientMeta {
  clientId: string;
  role: ClientRole;
  name: string;
}

interface RoomPage {
  id: string;
  elements: Array<{ id: string; [key: string]: unknown }>;
  [key: string]: unknown;
}

interface RoomState {
  roomId: string;
  pages: RoomPage[];
  currentPageIdx: number;
  childCanWrite: boolean;
  clients: Map<WebSocket, ClientMeta>;
  updatedAt: number;
}

const rooms = new Map<string, RoomState>();

function getOrCreateRoom(roomId: string): RoomState {
  let room = rooms.get(roomId);
  if (!room) {
    room = {
      roomId,
      pages: [],
      currentPageIdx: 0,
      childCanWrite: true,
      clients: new Map(),
      updatedAt: Date.now(),
    };
    rooms.set(roomId, room);
  }
  return room;
}

function getParticipants(room: RoomState) {
  const list: Array<{ clientId: string; role: ClientRole; name: string }> = [];
  for (const meta of room.clients.values()) {
    list.push({ clientId: meta.clientId, role: meta.role, name: meta.name });
  }
  return list;
}

function broadcastToRoom(room: RoomState, payload: unknown, exclude?: WebSocket) {
  const raw = JSON.stringify(payload);
  for (const [ws] of room.clients.entries()) {
    if (ws !== exclude && ws.readyState === WebSocket.OPEN) {
      ws.send(raw);
    }
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const GENERATED_QUESTIONS_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          qAr: { type: 'string', description: 'Question text in Arabic (or bilingual when English/Language lesson).' },
          qEn: { type: 'string', description: 'Question text in English (or same prompt if English topic).' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: 'Answer choices: 4 choices for MCQ/complete, or 2 choices [صح, خطأ] / [True, False] for True/False.',
          },
          answerIdx: {
            type: 'integer',
            description: '0-based index of the correct option in the options array.',
          },
          explainAr: { type: 'string', description: 'Brief encouraging explanation in Arabic.' },
          explainEn: { type: 'string', description: 'Brief encouraging explanation in English.' },
        },
        required: ['qAr', 'qEn', 'options', 'answerIdx'],
      },
    },
  },
  required: ['questions'],
} as const;

// Periodically prune stale empty rooms (> 3 hours inactive)
setInterval(() => {
  const now = Date.now();
  for (const [id, room] of rooms.entries()) {
    if (room.clients.size === 0 && now - room.updatedAt > 3 * 60 * 60 * 1000) {
      rooms.delete(id);
    }
  }
}, 15 * 60 * 1000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  // Serve exact-version MediaPipe Vision WASM assets same-origin with proper MIME type
  // so WebAssembly.instantiateStreaming does not fail/abort against external CDNs.
  const mediapipeWasmDir = path.resolve(__dirname, 'node_modules/@mediapipe/tasks-vision/wasm');
  const ALLOWED_MP_WASM_FILE = /^(?:vision|mask_tracker)_wasm(?:_module)?_internal\.(?:js|wasm)$/;
  app.get('/mediapipe-wasm/:file', (req, res) => {
    const fileName = String(req.params.file || '');
    if (!ALLOWED_MP_WASM_FILE.test(fileName)) {
      res.status(404).end();
      return;
    }
    const targetPath = path.join(mediapipeWasmDir, fileName);
    if (!fs.existsSync(targetPath)) {
      res.status(404).end();
      return;
    }
    const isWasm = fileName.endsWith('.wasm');
    res.setHeader('Content-Type', isWasm ? 'application/wasm' : 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(targetPath);
  });

  app.post('/api/ai/generate-questions', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const {
        topic = '',
        grade = '',
        count = 8,
        difficulty = 'medium',
        questionType = 'mcq',
        language = 'ar',
        subject = 'general',
      } = (req.body || {}) as {
        topic?: string;
        grade?: string;
        count?: number;
        difficulty?: string;
        questionType?: 'mcq' | 'truefalse' | 'complete' | 'mixed';
        language?: 'ar' | 'en';
        subject?: string;
      };

      const cleanTopic = String(topic || '').trim();
      if (!cleanTopic) {
        res.status(400).json({ error: 'Topic is required.' });
        return;
      }

      const safeCount = Math.max(1, Math.min(25, Number(count) || 8));
      const cleanGrade = String(grade || '').trim() || 'Primary / Preparatory';

      const typeInstruction =
        questionType === 'truefalse'
          ? 'Create True/False questions. Set options to ["صح", "خطأ"] for Arabic prompts or ["True", "False"] for English prompts, and set answerIdx to 0 or 1.'
          : questionType === 'complete'
          ? 'Create fill-in-the-blank (أكمل باستخدام ___ ) questions with 4 plausible answer choices where answerIdx points to the exact word/number completing the blank.'
          : questionType === 'mixed'
          ? 'Create a balanced mix of Multiple Choice (4 options), True/False (2 options), and Fill-in-the-Blank (4 options).'
          : 'Create Multiple Choice (MCQ) questions with exactly 4 distinct plausible options and answerIdx 0..3.';

      const prompt = [
        `Generate ${safeCount} educational classroom game questions.`,
        `Topic / Lesson: ${cleanTopic}`,
        `Subject category: ${subject}`,
        `Grade / Stage: ${cleanGrade}`,
        `Difficulty level: ${difficulty}`,
        `Primary interface language: ${language === 'ar' ? 'Arabic (with clear vowelization/clarity when helpful)' : 'English'}`,
        typeInstruction,
        'Make sure the correct answer position varies naturally across 0..3 (not always index 0). Keep text concise and screen-friendly for a classroom interactive whiteboard.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You are an expert Egyptian and international curriculum teacher creating accurate, classroom-ready interactive quiz questions with clear short options and zero ambiguity.',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GENERATED_QUESTIONS_SCHEMA as unknown as Record<string, unknown>,
        },
      });

      const rawJson = interaction.output_text?.trim() || '{"questions":[]}';
      const parsed = JSON.parse(rawJson) as { questions?: unknown[] };
      const list = Array.isArray(parsed.questions) ? parsed.questions : [];
      res.json({ questions: list });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate questions.';
      console.error('/api/ai/generate-questions error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/ai/extract-questions', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const {
        rawText,
        imageBase64,
        mimeType,
        language = 'ar',
        filename = 'uploaded-file',
      } = (req.body || {}) as {
        rawText?: string;
        imageBase64?: string;
        mimeType?: string;
        language?: 'ar' | 'en';
        filename?: string;
      };

      const contentBlocks: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: string; data: string }
      > = [];

      if (imageBase64 && mimeType) {
        const cleanData = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        if (mimeType === 'application/pdf') {
          contentBlocks.push({
            type: 'document',
            mime_type: 'application/pdf',
            data: cleanData,
          });
        } else {
          contentBlocks.push({
            type: 'image',
            mime_type: mimeType,
            data: cleanData,
          });
        }
      }

      const instructionText = [
        `Extract or convert educational questions from "${filename}" into structured classroom quiz items.`,
        'Rules:',
        '- If the input already contains questions and choices/answers, preserve every question accurately with its exact correct answer (answerIdx).',
        '- If the input only contains Q&A pairs without distractors, create 3 plausible wrong distractors for each question so it has 4 options.',
        '- If the input is a worksheet, passage, or image of exercises, convert all exercises/questions into clear MCQ or True/False questions (up to 30 items).',
        `- Output both qAr and qEn (preserve original Arabic or English text cleanly; prefer ${language === 'ar' ? 'Arabic' : 'English'} when translating missing side).`,
        rawText ? `\nExtracted text content:\n${String(rawText).slice(0, 45000)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      contentBlocks.push({ type: 'text', text: instructionText });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You accurately perform OCR and structured question extraction from teacher worksheets, exams, Word/PowerPoint/Excel content, PDFs, and photos.',
        input: contentBlocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GENERATED_QUESTIONS_SCHEMA as unknown as Record<string, unknown>,
        },
      });

      const rawJson = interaction.output_text?.trim() || '{"questions":[]}';
      const parsed = JSON.parse(rawJson) as { questions?: unknown[] };
      const list = Array.isArray(parsed.questions) ? parsed.questions : [];
      res.json({ questions: list });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to extract questions.';
      console.error('/api/ai/extract-questions error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  const GENERATED_THEME_SCHEMA = {
    type: 'object',
    properties: {
      characterName: { type: 'string' },
      franchise: { type: 'string' },
      emoji: { type: 'string' },
      motifEmojis: { type: 'array', items: { type: 'string' } },
      accent: { type: 'string', description: 'Primary hex color e.g. #DC2626' },
      secondaryAccent: { type: 'string', description: 'Secondary hex color e.g. #1D4ED8' },
      highlight: { type: 'string', description: 'Light accent hex color for dark mode e.g. #F87171' },
      dayBoardBg: { type: 'string', description: 'Very light, high-contrast whiteboard background hex' },
      dayBoardGrad: { type: 'array', items: { type: 'string' }, description: '3 light hex stops' },
      dayAppBg: { type: 'string', description: 'Soft light outer chrome hex' },
      dayInk: { type: 'string', description: 'Very dark legible ink hex for light board' },
      nightBoardBg: { type: 'string', description: 'Deep dark board background hex' },
      nightBoardGrad: { type: 'array', items: { type: 'string' }, description: '3 deep dark hex stops' },
      nightAppBg: { type: 'string', description: 'Deep dark outer chrome hex' },
      nightInk: { type: 'string', description: 'Crisp light ink hex for dark board' },
      waveform: { type: 'string', enum: ['sine', 'triangle', 'square', 'sawtooth'] },
      scaleHz: { type: 'array', items: { type: 'number' }, description: '4 pleasant chime frequencies between 220 and 1200 Hz' },
    },
    required: [
      'characterName',
      'emoji',
      'accent',
      'secondaryAccent',
      'highlight',
      'dayBoardBg',
      'dayBoardGrad',
      'dayAppBg',
      'dayInk',
      'nightBoardBg',
      'nightBoardGrad',
      'nightAppBg',
      'nightInk',
      'waveform',
      'scaleHz',
    ],
  } as const;

  app.post('/api/ai/generate-theme', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const { characterName = '' } = (req.body || {}) as { characterName?: string };
      const cleanName = String(characterName || '').trim().slice(0, 80);
      if (!cleanName) {
        res.status(400).json({ error: 'characterName is required.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a UI color designer creating classroom-safe, high-contrast interactive whiteboard color palettes inspired by cartoon/movie characters. Day board backgrounds must remain very soft and light (#F3F7FF to #FFFFFF) so handwriting is crystal clear; night board backgrounds must be rich and deep with bright crisp ink.',
        input: `Design a harmonious Day + Night interactive whiteboard theme palette inspired by the character or movie: "${cleanName}". Keep the characterName matching the user input (preserving Arabic if Arabic was provided). Include franchise name if recognizable, a fitting emoji, 3 motif emojis, hex colors, waveform, and 4 pleasant musical chime frequencies in Hz.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GENERATED_THEME_SCHEMA as unknown as Record<string, unknown>,
        },
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      res.json({ blueprint: parsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate theme.';
      console.error('/api/ai/generate-theme error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/rooms/:roomId', (req, res) => {
    const room = rooms.get(req.params.roomId);
    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }
    res.json({
      roomId: room.roomId,
      pages: room.pages,
      currentPageIdx: room.currentPageIdx,
      childCanWrite: room.childCanWrite,
      participants: getParticipants(room),
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 50 * 1024 * 1024,
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = new URL(req.url || '/', 'http://localhost:3000').pathname;
    if (pathname === '/ws-board') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/', 'http://localhost:3000');
    const roomId = (url.searchParams.get('room') || '').trim().slice(0, 40);
    const role: ClientRole = url.searchParams.get('role') === 'child' ? 'child' : 'teacher';
    const clientId = (url.searchParams.get('clientId') || `${role}-${Date.now()}`).slice(0, 64);
    const name = (url.searchParams.get('name') || (role === 'teacher' ? "Tr. Radwa El-Shafe'y" : 'Student')).slice(0, 48);

    if (!roomId) {
      ws.close(1008, 'Missing roomId');
      return;
    }

    const room = getOrCreateRoom(roomId);
    const meta: ClientMeta = { clientId, role, name };
    room.clients.set(ws, meta);
    room.updatedAt = Date.now();

    // Send initial authoritative room snapshot to joining client
    ws.send(
      JSON.stringify({
        type: 'room:init',
        roomId: room.roomId,
        pages: room.pages,
        currentPageIdx: room.currentPageIdx,
        childCanWrite: room.childCanWrite,
        participants: getParticipants(room),
      })
    );

    // Notify everyone in room about updated presence
    broadcastToRoom(room, {
      type: 'room:presence',
      participants: getParticipants(room),
      childCanWrite: room.childCanWrite,
    });

    ws.on('message', (rawBuf) => {
      try {
        const msg = JSON.parse(rawBuf.toString()) as { type: string; [key: string]: unknown };
        room.updatedAt = Date.now();

        if (msg.type === 'room:sync' && meta.role === 'teacher') {
          if (Array.isArray(msg.pages)) {
            room.pages = msg.pages as RoomPage[];
          }
          if (typeof msg.currentPageIdx === 'number') {
            room.currentPageIdx = msg.currentPageIdx;
          }
          if (typeof msg.childCanWrite === 'boolean') {
            room.childCanWrite = msg.childCanWrite;
          }
          broadcastToRoom(
            room,
            {
              type: 'room:sync',
              pages: room.pages,
              currentPageIdx: room.currentPageIdx,
              childCanWrite: room.childCanWrite,
            },
            ws
          );
        } else if (msg.type === 'permission:set' && meta.role === 'teacher') {
          room.childCanWrite = Boolean(msg.childCanWrite);
          broadcastToRoom(room, {
            type: 'permission:set',
            childCanWrite: room.childCanWrite,
          });
        } else if (msg.type === 'page:nav' && meta.role === 'teacher') {
          if (typeof msg.currentPageIdx === 'number') {
            room.currentPageIdx = msg.currentPageIdx;
            broadcastToRoom(room, { type: 'page:nav', currentPageIdx: room.currentPageIdx }, ws);
          }
        } else if (msg.type === 'page:meta' && meta.role === 'teacher') {
          const pageId = String(msg.pageId || '');
          const patch = msg.patch as Record<string, unknown> | undefined;
          if (pageId && patch) {
            room.pages = room.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p));
            broadcastToRoom(room, { type: 'page:meta', pageId, patch }, ws);
          }
        } else if (msg.type === 'element:add') {
          if (meta.role === 'child' && !room.childCanWrite) return;
          const pageId = String(msg.pageId || '');
          const element = msg.element as { id: string; [key: string]: unknown } | undefined;
          if (!pageId || !element?.id) return;
          const targetPage = room.pages.find((p) => p.id === pageId);
          if (!targetPage) return;
          // Idempotent add guard
          if (!targetPage.elements.some((el) => el.id === element.id)) {
            targetPage.elements.push(element);
            broadcastToRoom(room, { type: 'element:add', pageId, element, senderId: meta.clientId }, ws);
          }
        } else if (msg.type === 'page:elements') {
          if (meta.role === 'child' && !room.childCanWrite) return;
          const pageId = String(msg.pageId || '');
          const elements = msg.elements as Array<{ id: string; [key: string]: unknown }> | undefined;
          if (!pageId || !Array.isArray(elements)) return;
          room.pages = room.pages.map((p) => (p.id === pageId ? { ...p, elements } : p));
          broadcastToRoom(room, { type: 'page:elements', pageId, elements, senderId: meta.clientId }, ws);
        } else if (msg.type === 'cursor:move') {
          broadcastToRoom(
            room,
            {
              type: 'cursor:move',
              clientId: meta.clientId,
              role: meta.role,
              name: meta.name,
              x: msg.x,
              y: msg.y,
              color: msg.color,
            },
            ws
          );
        } else if (msg.type === 'effect:trigger') {
          broadcastToRoom(room, { type: 'effect:trigger', kind: msg.kind }, ws);
        }
      } catch {
        // Ignore malformed messages safely
      }
    });

    ws.on('close', () => {
      room.clients.delete(ws);
      room.updatedAt = Date.now();
      broadcastToRoom(room, {
        type: 'room:presence',
        participants: getParticipants(room),
        childCanWrite: room.childCanWrite,
      });
    });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distPath, 'index.html');
  const hasCompiledDist = fs.existsSync(distIndex);

  if (process.env.NODE_ENV !== 'production' && !hasCompiledDist) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // Vite 8 injects /@vite/client and unconditionally connects to port 24678
    // even when hmr/ws are false in middlewareMode. Keep all client exports
    // (updateStyle, removeStyle, createHotContext) intact while skipping the
    // unsupported dev WebSocket handshake.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* dev HMR WebSocket disabled */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distPath, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          } else if (/[\\/]assets[\\/].+-[a-zA-Z0-9_-]{6,}\.(js|css|mjs)$/.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', async (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      // Guard against transient missing dist/index.html while `vite build` refreshes dist/
      if (!fs.existsSync(distIndex)) {
        for (let i = 0; i < 10 && !fs.existsSync(distIndex); i++) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }
      if (!fs.existsSync(distIndex)) {
        res.status(503);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(
          '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta http-equiv="refresh" content="1"><title>جاري التحديث...</title></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#0f172a;color:#e2e8f0">جاري تجهيز السبورة...</body></html>'
        );
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(distIndex, (err) => {
        if (err && !res.headersSent) {
          res.status(503);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.send(
            '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta http-equiv="refresh" content="1"><title>جاري التحديث...</title></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#0f172a;color:#e2e8f0">جاري تجهيز السبورة...</body></html>'
          );
        }
      });
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`RHS School server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
