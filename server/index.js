import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import downloadRouter from './routes/download.js';
import toolsRouter from './routes/tools.js';
import { ensureTmpDir, getBinaries, killAll } from './services/ytdlp.js';
import { startCleanup } from './utils/cleanup.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const isProduction = process.env.NODE_ENV === 'production';
const clientDist = path.resolve(__dirname, '..', 'client', 'dist');
const clientIndex = path.join(clientDist, 'index.html');
const hasBuild = fs.existsSync(clientIndex);

app.disable('x-powered-by');

if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '16kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Math.max(1, Number(process.env.RATE_LIMIT_MAX || 40)),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.' },
});

app.use('/api', limiter);
app.use('/api', toolsRouter);
app.use('/api', downloadRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Ruta de API no encontrada.' });
});

if (hasBuild) {
  app.use(express.static(clientDist, {
    index: false,
    maxAge: isProduction ? '1h' : 0,
  }));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'Ruta de API no encontrada.' });
    }
    return res.sendFile(clientIndex);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      message: 'API en marcha. Ejecuta el cliente con npm run dev o compila con npm run build.',
    });
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

/** @type {import('express').ErrorRequestHandler} */
const errorHandler = (error, _req, res, _next) => {
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la solicitud no es JSON válido.' });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor.' });
};

app.use(errorHandler);

await ensureTmpDir();
startCleanup();

const server = app.listen(PORT, async () => {
  console.log(`API escuchando en http://localhost:${PORT}`);

  const binaries = await getBinaries();
  console.log(`yt-dlp: ${binaries.ytdlp || 'NO ENCONTRADO'}`);
  console.log(`ffmpeg: ${binaries.ffmpeg || 'NO ENCONTRADO'}`);

  if (!binaries.ok) {
    console.warn('Faltan binarios. Instala yt-dlp y ffmpeg y asegúrate de que estén en PATH.');
  }
});

let closing = false;

/** @param {string} signal */
function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(`\n${signal} recibido. Cerrando…`);
  killAll();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref?.();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('Promesa rechazada sin manejar:', reason);
});
