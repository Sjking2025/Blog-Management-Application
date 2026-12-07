import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { AppError } from '../utils/appError.js';

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

/**
 * Creates a configured Multer middleware for single cover image uploads.
 */
export function createImageUploadMiddleware({ uploadDirectory, maxFileSizeBytes }) {
  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadDirectory);
    },
    filename: (_req, file, callback) => {
      const extension =
        ALLOWED_MIME_TYPES.get(file.mimetype) ||
        path.extname(file.originalname).toLowerCase() ||
        '.jpg';
      const uniqueName = `post-${Date.now()}-${crypto.randomUUID()}${extension}`;
      callback(null, uniqueName);
    },
  });

  const fileFilter = (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(
        new AppError('Validation failed.', 400, {
          image: 'Only JPG, PNG, WebP, or GIF image files are allowed.',
        })
      );
      return;
    }
    callback(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxFileSizeBytes,
      files: 1,
    },
  });
}
