import { Router } from 'express';

/**
 * Wraps async route handlers so rejected promises forward cleanly to errorHandler.
 */
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/**
 * Registers RESTful blog post endpoints.
 */
export function createPostRouter(postController, uploadMiddleware) {
  const router = Router();

  router.get('/', asyncHandler(postController.getAll));
  router.get('/:id', asyncHandler(postController.getById));
  router.post('/', uploadMiddleware.single('image'), asyncHandler(postController.create));
  router.put('/:id', uploadMiddleware.single('image'), asyncHandler(postController.update));
  router.delete('/:id', asyncHandler(postController.remove));

  return router;
}
