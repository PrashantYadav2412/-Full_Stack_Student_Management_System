import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { pingDatabase } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createStudentRepository } from './repositories/studentRepository.js';
import { createStudentRouter } from './routes/studentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistDir = path.resolve(__dirname, '../../client/dist');

/**
 * Builds the Express application with injectable repository and health check dependencies.
 */
export function createApp({
  studentRepository = createStudentRepository(),
  dbHealthCheck = pingDatabase,
  enableLogging = env.nodeEnv !== 'test',
  serveClient = env.serveClient,
} = {}) {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
    })
  );

  if (enableLogging) {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      const ok = await dbHealthCheck();
      if (!ok) {
        return res.status(503).json({
          status: 'degraded',
          database: 'disconnected',
          message: 'MySQL health check returned no result.',
        });
      }
      return res.json({
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return res.status(503).json({
        status: 'degraded',
        database: 'disconnected',
        code: error?.code ?? 'DB_ERROR',
        message: 'Cannot reach MySQL. Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and run "npm run db:seed".',
      });
    }
  });

  app.use('/api/students', createStudentRouter(studentRepository));

  if (serveClient && fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);

  return app;
}
