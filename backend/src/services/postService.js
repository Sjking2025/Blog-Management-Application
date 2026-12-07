import { AppError } from '../utils/appError.js';
import { validatePostPayload } from '../validators/postValidator.js';

/**
 * Business logic layer for blog posts.
 * Coordinates validation, repository persistence, and uploaded file lifecycle.
 */
export class PostService {
  constructor(postRepository, fileStorageService) {
    this.postRepository = postRepository;
    this.fileStorage = fileStorageService;
  }

  async listPosts(filters = {}) {
    return this.postRepository.findAll(filters);
  }

  async getPostById(id) {
    const post = await this.postRepository.findById(id);
    if (!post) {
      throw new AppError(`Blog post with ID ${id} was not found.`, 404);
    }
    return post;
  }

  async createPost(payload, uploadedFile) {
    const validation = validatePostPayload(payload, {
      requireImage: true,
      hasUploadedImage: Boolean(uploadedFile),
    });

    if (!validation.isValid) {
      if (uploadedFile) {
        await this.fileStorage.deleteByPublicPath(uploadedFile.filename);
      }
      throw new AppError('Validation failed.', 400, validation.errors);
    }

    const imagePath = this.fileStorage.toPublicPath(uploadedFile.filename);

    try {
      return await this.postRepository.create({
        ...validation.sanitized,
        imagePath,
      });
    } catch (error) {
      await this.fileStorage.deleteByPublicPath(imagePath);
      throw error;
    }
  }

  async updatePost(id, payload, uploadedFile) {
    const existingPost = await this.postRepository.findById(id);
    if (!existingPost) {
      if (uploadedFile) {
        await this.fileStorage.deleteByPublicPath(uploadedFile.filename);
      }
      throw new AppError(`Blog post with ID ${id} was not found.`, 404);
    }

    const validation = validatePostPayload(payload, {
      requireImage: false,
      hasUploadedImage: Boolean(uploadedFile),
    });

    if (!validation.isValid) {
      if (uploadedFile) {
        await this.fileStorage.deleteByPublicPath(uploadedFile.filename);
      }
      throw new AppError('Validation failed.', 400, validation.errors);
    }

    const nextImagePath = uploadedFile
      ? this.fileStorage.toPublicPath(uploadedFile.filename)
      : existingPost.imageUrl;

    try {
      const updatedPost = await this.postRepository.update(id, {
        ...validation.sanitized,
        imagePath: nextImagePath,
      });

      if (uploadedFile && existingPost.imageUrl !== nextImagePath) {
        await this.fileStorage.deleteByPublicPath(existingPost.imageUrl);
      }

      return updatedPost;
    } catch (error) {
      if (uploadedFile) {
        await this.fileStorage.deleteByPublicPath(nextImagePath);
      }
      throw error;
    }
  }

  async deletePost(id) {
    const existingPost = await this.postRepository.findById(id);
    if (!existingPost) {
      throw new AppError(`Blog post with ID ${id} was not found.`, 404);
    }

    await this.postRepository.deleteById(id);
    await this.fileStorage.deleteByPublicPath(existingPost.imageUrl);
  }
}
