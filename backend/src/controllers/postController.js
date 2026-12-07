import { AppError } from '../utils/appError.js';
import { parsePostId } from '../validators/postValidator.js';

/**
 * HTTP controller adapting Express requests/responses to PostService calls.
 */
export class PostController {
  constructor(postService) {
    this.postService = postService;
  }

  getAll = async (req, res) => {
    const { search = '', sort = 'newest' } = req.query;
    const posts = await this.postService.listPosts({ search, sort });

    res.status(200).json({
      success: true,
      data: posts,
    });
  };

  getById = async (req, res) => {
    const id = parsePostId(req.params.id);
    if (!id) {
      throw new AppError('Invalid post ID. Must be a positive integer.', 400);
    }

    const post = await this.postService.getPostById(id);

    res.status(200).json({
      success: true,
      data: post,
    });
  };

  create = async (req, res) => {
    const createdPost = await this.postService.createPost(req.body, req.file);

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully.',
      data: createdPost,
    });
  };

  update = async (req, res) => {
    const id = parsePostId(req.params.id);
    if (!id) {
      throw new AppError('Invalid post ID. Must be a positive integer.', 400);
    }

    const updatedPost = await this.postService.updatePost(id, req.body, req.file);

    res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      data: updatedPost,
    });
  };

  remove = async (req, res) => {
    const id = parsePostId(req.params.id);
    if (!id) {
      throw new AppError('Invalid post ID. Must be a positive integer.', 400);
    }

    await this.postService.deletePost(id);

    res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.',
    });
  };
}
