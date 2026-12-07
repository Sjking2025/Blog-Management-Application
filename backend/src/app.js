import cors from 'cors';
import express from 'express';
import { createErrorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { createPostRouter } from './routes/postRoutes.js';

/**
 * Builds and wires the Express application using injected dependencies.
 * Separating app construction from server startup makes HTTP integration testing effortless.
 */
export function createApp({
  postController,
  uploadMiddleware,
  uploadDirectory,
  corsOrigin = 'http://localhost:3000',
  maxFileSizeMb = 5,
}) {
  const app = express();

  const allowedOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl requests (no Origin header) and configured origins.
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      },
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded cover images statically.
  app.use('/uploads', express.static(uploadDirectory));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
    });
  });

  app.use('/api/posts', createPostRouter(postController, uploadMiddleware));

  app.use(notFoundHandler);
  app.use(createErrorHandler(maxFileSizeMb));

  return app;
}
