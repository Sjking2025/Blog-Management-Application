import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

/**
 * Centralized application configuration parsed from environment variables.
 * Keeping configuration in one module avoids scattering process.env reads across layers.
 */
export const env = Object.freeze({
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  db: Object.freeze({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'blog_management',
  }),
  upload: Object.freeze({
    maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 5,
    maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024,
    directory: path.resolve(backendRoot, process.env.UPLOAD_DIR || 'uploads'),
  }),
});
