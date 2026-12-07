import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '@/lib/config';
import type { PostFormErrors, PostFormValues } from '@/types/post';

export const POST_LIMITS = {
  titleMin: 3,
  titleMax: 180,
  descriptionMin: 10,
  descriptionMax: 10000,
} as const;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) return false;

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Validates a selected image file before previewing or submitting.
 */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please choose a valid JPG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image file size must not exceed 5 MB.';
  }
  return null;
}

/**
 * Validates all blog post form inputs on the client before calling the REST API.
 */
export function validatePostForm(
  values: PostFormValues,
  options: { requireImage: boolean }
): PostFormErrors {
  const errors: PostFormErrors = {};

  const title = values.title.trim();
  const description = values.description.trim();
  const publishDate = values.publishDate.trim();

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < POST_LIMITS.titleMin) {
    errors.title = `Title must be at least ${POST_LIMITS.titleMin} characters.`;
  } else if (title.length > POST_LIMITS.titleMax) {
    errors.title = `Title must not exceed ${POST_LIMITS.titleMax} characters.`;
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < POST_LIMITS.descriptionMin) {
    errors.description = `Description must be at least ${POST_LIMITS.descriptionMin} characters.`;
  } else if (description.length > POST_LIMITS.descriptionMax) {
    errors.description = `Description must not exceed ${POST_LIMITS.descriptionMax} characters.`;
  }

  if (!publishDate) {
    errors.publishDate = 'Publish date is required.';
  } else if (!isValidCalendarDate(publishDate)) {
    errors.publishDate = 'Please enter a valid date in YYYY-MM-DD format.';
  }

  if (options.requireImage && !values.imageFile) {
    errors.image = 'Please upload a cover image for this blog post.';
  } else if (values.imageFile) {
    const imageError = validateImageFile(values.imageFile);
    if (imageError) {
      errors.image = imageError;
    }
  }

  return errors;
}
