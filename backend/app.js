import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import env from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

app.set('trust proxy', env.trustProxy);

// Security headers
app.use(helmet());
app.use('/api', cors({ origin: env.clientUrls }));
app.use(express.json({ limit: '20kb' }));
// Express 5 leaves req.body undefined when there is no JSON body
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});
if (env.nodeEnv === 'development') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    success: connected,
    database: connected ? 'connected' : 'disconnected',
  });
});

// API responses contain private data and must not be cached
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api', notFound);

// Optional single-server deployment: if the React app has been built,
// serve it from this server in production.
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist');

if (env.nodeEnv === 'production' && existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Let React Router handle every other URL
  app.get('/{*splat}', (_req, res) => res.sendFile('index.html', { root: clientDist }));
}

app.use(notFound);
app.use(errorHandler);

export default app;
