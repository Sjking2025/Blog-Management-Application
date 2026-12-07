const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const POST_VALIDATION_RULES = Object.freeze({
  TITLE_MIN_LENGTH: 3,
  TITLE_MAX_LENGTH: 180,
  DESCRIPTION_MIN_LENGTH: 10,
  DESCRIPTION_MAX_LENGTH: 10000,
});

/**
 * Checks whether a YYYY-MM-DD string represents a real calendar date.
 */
function isValidCalendarDate(value) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Validates and normalizes blog post input fields.
 * Pure function with zero side effects so it can be reused and unit-tested easily.
 */
export function validatePostPayload(payload, { requireImage = true, hasUploadedImage = false } = {}) {
  const errors = {};

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';
  const publishDate = typeof payload.publishDate === 'string' ? payload.publishDate.trim() : '';

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < POST_VALIDATION_RULES.TITLE_MIN_LENGTH) {
    errors.title = `Title must be at least ${POST_VALIDATION_RULES.TITLE_MIN_LENGTH} characters.`;
  } else if (title.length > POST_VALIDATION_RULES.TITLE_MAX_LENGTH) {
    errors.title = `Title must not exceed ${POST_VALIDATION_RULES.TITLE_MAX_LENGTH} characters.`;
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < POST_VALIDATION_RULES.DESCRIPTION_MIN_LENGTH) {
    errors.description = `Description must be at least ${POST_VALIDATION_RULES.DESCRIPTION_MIN_LENGTH} characters.`;
  } else if (description.length > POST_VALIDATION_RULES.DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description must not exceed ${POST_VALIDATION_RULES.DESCRIPTION_MAX_LENGTH} characters.`;
  }

  if (!publishDate) {
    errors.publishDate = 'Publish date is required.';
  } else if (!isValidCalendarDate(publishDate)) {
    errors.publishDate = 'Publish date must be a valid date in YYYY-MM-DD format.';
  }

  if (requireImage && !hasUploadedImage) {
    errors.image = 'Cover image is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title,
      description,
      publishDate,
    },
  };
}

/**
 * Validates route ID parameter to ensure it is a positive integer.
 */
export function parsePostId(rawId) {
  const numericId = Number(rawId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  return numericId;
}
