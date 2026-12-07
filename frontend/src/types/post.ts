export interface BlogPost {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  publishDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PostFormValues {
  title: string;
  description: string;
  publishDate: string;
  imageFile: File | null;
}

export interface PostFormErrors {
  title?: string;
  description?: string;
  publishDate?: string;
  image?: string;
  general?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: PostFormErrors;
}
