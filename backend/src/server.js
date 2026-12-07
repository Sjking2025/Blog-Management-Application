import { createApp } from './app.js';
import { createDatabasePool, testDatabaseConnection } from './config/database.js';
import { env } from './config/env.js';
import { PostController } from './controllers/postController.js';
import { createImageUploadMiddleware } from './middleware/uploadMiddleware.js';
import { PostRepository } from './repositories/postRepository.js';
import { FileStorageService } from './services/fileStorageService.js';
import { PostService } from './services/postService.js';

/**
 * Composition root: instantiates infrastructure adapters, repositories, services,
 * controllers, and starts the HTTP server.
 */
async function bootstrap() {
  const dbPool = createDatabasePool(env.db);
  const fileStorageService = new FileStorageService(env.upload.directory);

  await fileStorageService.ensureUploadDirectory();

  try {
    await testDatabaseConnection(dbPool);
    console.log(`Connected to MySQL database "${env.db.database}" at ${env.db.host}:${env.db.port}`);
  } catch (error) {
    console.error('Failed to connect to MySQL database:', error.message);
    process.exit(1);
  }

  const postRepository = new PostRepository(dbPool);
  const postService = new PostService(postRepository, fileStorageService);
  const postController = new PostController(postService);
  const uploadMiddleware = createImageUploadMiddleware({
    uploadDirectory: env.upload.directory,
    maxFileSizeBytes: env.upload.maxFileSizeBytes,
  });

  const app = createApp({
    postController,
    uploadMiddleware,
    uploadDirectory: env.upload.directory,
    corsOrigin: env.corsOrigin,
    maxFileSizeMb: env.upload.maxFileSizeMb,
  });

  const server = app.listen(env.port, () => {
    console.log(`Blog Management API listening on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    console.log('Shutting down server...');
    server.close(async () => {
      await dbPool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
