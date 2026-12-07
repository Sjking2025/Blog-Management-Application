import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Encapsulates local disk operations for uploaded post images.
 * Isolating file-system logic satisfies Single Responsibility & Dependency Inversion.
 */
export class FileStorageService {
  constructor(uploadDirectory) {
    this.uploadDirectory = path.resolve(uploadDirectory);
  }

  /**
   * Ensures the uploads directory exists before handling requests.
   */
  async ensureUploadDirectory() {
    await fs.mkdir(this.uploadDirectory, { recursive: true });
  }

  /**
   * Builds the public URL path stored in the database from a filename.
   */
  toPublicPath(filename) {
    return `/uploads/${filename}`;
  }

  /**
   * Safely deletes an uploaded image by its public `/uploads/...` path or filename.
   * Ignores missing files and protects seeded sample assets from accidental deletion.
   */
  async deleteByPublicPath(publicPath) {
    if (!publicPath || typeof publicPath !== 'string') {
      return;
    }

    const filename = path.basename(publicPath);
    if (!filename || filename.startsWith('sample-')) {
      return;
    }

    const resolvedTarget = path.resolve(this.uploadDirectory, filename);
    const relative = path.relative(this.uploadDirectory, resolvedTarget);

    // Prevent path traversal outside the upload directory.
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      return;
    }

    try {
      await fs.unlink(resolvedTarget);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}
