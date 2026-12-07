import multer from 'multer';
import { AppError } from '../utils/appError.js';

/**
 * Fallback 404 handler for unmatched API routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404));
}

/**
 * Creates the centralized Express error handler.
 * Normalizes Multer errors, domain AppErrors, and unexpected failures into consistent JSON.
 */
export function createErrorHandler(maxFileSizeMb = 5) {
  return function errorHandler(error, _req, res, _next) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: {
            image: `Image file size must not exceed ${maxFileSizeMb} MB.`,
          },
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
        errors: {
          image: error.message,
        },
      });
    }

    if (error instanceof AppError) {
      const response = {
        success: false,
        message: error.message,
      };

      if (error.errors) {
        response.errors = error.errors;
      }

      return res.status(error.statusCode).json(response);
    }

    console.error('Unhandled server error:', error);

    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred.',
    });
  };
}
