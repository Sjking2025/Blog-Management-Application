import { API_BASE_URL } from '@/lib/config';
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  BlogPost,
  PostFormErrors,
  PostFormValues,
} from '@/types/post';

export class ApiRequestError extends Error {
  statusCode: number;
  fieldErrors?: PostFormErrors;

  constructor(message: string, statusCode = 500, fieldErrors?: PostFormErrors) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Resolves a stored relative `/uploads/...` path or full URL into a fetchable image URL.
 */
export function resolvePostImageUrl(imageUrl: string): string {
  if (!imageUrl) return '';
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  const normalizedPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  let body: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    body = await response.json();
  } catch {
    throw new ApiRequestError(
      'Unable to parse server response. Please verify the backend API is running.',
      response.status
    );
  }

  if (!response.ok || !body || !body.success) {
    const errBody = body as ApiErrorResponse | null;
    throw new ApiRequestError(
      errBody?.message || 'Request failed.',
      response.status,
      errBody?.errors
    );
  }

  return body.data;
}

function buildPostFormData(values: PostFormValues): FormData {
  const formData = new FormData();
  formData.append('title', values.title.trim());
  formData.append('description', values.description.trim());
  formData.append('publishDate', values.publishDate.trim());
  if (values.imageFile) {
    formData.append('image', values.imageFile);
  }
  return formData;
}

export async function fetchPosts(params?: {
  search?: string;
  sort?: 'newest' | 'oldest';
}): Promise<BlogPost[]> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) {
    query.set('search', params.search.trim());
  }
  if (params?.sort) {
    query.set('sort', params.sort);
  }

  const queryString = query.toString();
  const url = `${API_BASE_URL}/api/posts${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, { cache: 'no-store' });
  return parseJsonResponse<BlogPost[]>(response);
}

export async function fetchPostById(id: string | number): Promise<BlogPost> {
  const response = await fetch(`${API_BASE_URL}/api/posts/${id}`, {
    cache: 'no-store',
  });
  return parseJsonResponse<BlogPost>(response);
}

export async function createPost(values: PostFormValues): Promise<BlogPost> {
  const response = await fetch(`${API_BASE_URL}/api/posts`, {
    method: 'POST',
    body: buildPostFormData(values),
  });
  return parseJsonResponse<BlogPost>(response);
}

export async function updatePost(id: string | number, values: PostFormValues): Promise<BlogPost> {
  const response = await fetch(`${API_BASE_URL}/api/posts/${id}`, {
    method: 'PUT',
    body: buildPostFormData(values),
  });
  return parseJsonResponse<BlogPost>(response);
}

export async function deletePost(id: string | number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/posts/${id}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<unknown>(response);
}
