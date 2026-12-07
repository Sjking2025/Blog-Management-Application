'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, ImagePlus, RefreshCw, UploadCloud } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import {
  ApiRequestError,
  createPost,
  resolvePostImageUrl,
  updatePost,
} from '@/lib/api/postsApi';
import { getTodayDateInputValue } from '@/lib/utils/formatDate';
import {
  POST_LIMITS,
  validateImageFile,
  validatePostForm,
} from '@/lib/validation/postValidation';
import type { BlogPost, PostFormErrors } from '@/types/post';

interface PostFormProps {
  mode: 'create' | 'edit';
  initialPost?: BlogPost;
}

export function PostForm({ mode, initialPost }: PostFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const titleId = useId();
  const dateId = useId();
  const descriptionId = useId();
  const imageId = useId();

  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [description, setDescription] = useState(initialPost?.description ?? '');
  const [publishDate, setPublishDate] = useState(
    initialPost?.publishDate ?? getTodayDateInputValue()
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialPost?.imageUrl ? resolvePostImageUrl(initialPost.imageUrl) : ''
  );
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<PostFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Revoke object URLs created for local file previews when unmounted or replaced.
  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) return;

    const imageValidationError = validateImageFile(file);
    if (imageValidationError) {
      setErrors((prev) => ({ ...prev, image: imageValidationError }));
      return;
    }

    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleSelectedFile(event.target.files?.[0]);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleSelectedFile(event.dataTransfer.files?.[0]);
  };

  const clearSelectedImage = () => {
    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (mode === 'edit' && initialPost?.imageUrl) {
      setPreviewUrl(resolvePostImageUrl(initialPost.imageUrl));
    } else {
      setPreviewUrl('');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validatePostForm(
      { title, description, publishDate, imageFile },
      { requireImage: mode === 'create' }
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload = { title, description, publishDate, imageFile };
      const savedPost =
        mode === 'create'
          ? await createPost(payload)
          : await updatePost(initialPost!.id, payload);

      showToast(
        mode === 'create'
          ? 'Blog post published successfully.'
          : 'Blog post updated successfully.'
      );
      router.push(`/posts/${savedPost.id}`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setErrors({
          ...error.fieldErrors,
          general: error.fieldErrors ? undefined : error.message,
        });
        showToast(error.message, 'error');
      } else {
        const message = 'Could not reach the backend server. Please try again.';
        setErrors({ general: message });
        showToast(message, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {errors.general && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>{errors.general}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <label htmlFor={titleId} className="block text-sm font-medium text-zinc-900">
            Post Title <span className="text-red-600">*</span>
          </label>
          <input
            id={titleId}
            name="title"
            type="text"
            value={title}
            maxLength={POST_LIMITS.titleMax}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g. Crafting Resilient REST APIs with Express and MySQL"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? `${titleId}-error` : `${titleId}-hint`}
            className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-200'
            }`}
          />
          <div className="mt-1.5 flex items-center justify-between gap-2">
            {errors.title ? (
              <p id={`${titleId}-error`} className="text-xs font-medium text-red-600">
                {errors.title}
              </p>
            ) : (
              <p id={`${titleId}-hint`} className="text-xs text-slate-500">
                Minimum {POST_LIMITS.titleMin} characters.
              </p>
            )}
            <span className="text-xs text-slate-400">
              {title.trim().length}/{POST_LIMITS.titleMax}
            </span>
          </div>
        </div>

        <div>
          <label htmlFor={dateId} className="block text-sm font-medium text-zinc-900">
            Publish Date <span className="text-red-600">*</span>
          </label>
          <input
            id={dateId}
            name="publishDate"
            type="date"
            value={publishDate}
            onChange={(event) => {
              setPublishDate(event.target.value);
              if (errors.publishDate) setErrors((prev) => ({ ...prev, publishDate: undefined }));
            }}
            aria-invalid={Boolean(errors.publishDate)}
            aria-describedby={errors.publishDate ? `${dateId}-error` : undefined}
            className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:outline-none focus:ring-2 ${
              errors.publishDate
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-200'
            }`}
          />
          {errors.publishDate && (
            <p id={`${dateId}-error`} className="mt-1.5 text-xs font-medium text-red-600">
              {errors.publishDate}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={imageId} className="block text-sm font-medium text-zinc-900">
          Cover Image {mode === 'create' && <span className="text-red-600">*</span>}
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          {mode === 'edit'
            ? 'Upload a new image to replace the current cover, or leave it unchanged.'
            : 'Accepted formats: JPG, PNG, WebP, or GIF up to 5 MB.'}
        </p>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-2 rounded-xl border-2 border-dashed p-5 transition-colors ${
            errors.image
              ? 'border-red-400 bg-red-50/40'
              : isDragging
                ? 'border-pink-500 bg-pink-50/40'
                : 'border-zinc-300 bg-zinc-50/60 hover:border-zinc-400'
          }`}
        >
          <input
            ref={fileInputRef}
            id={imageId}
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileInputChange}
            className="sr-only"
          />

          {previewUrl ? (
            <div className="space-y-4">
              <div className="relative aspect-[16/9] max-h-80 w-full overflow-hidden rounded-lg border border-zinc-200 bg-white">
                <img
                  src={previewUrl}
                  alt="Cover image preview"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  {imageFile ? (
                    <span>
                      Selected: <strong className="text-zinc-900">{imageFile.name}</strong> (
                      {(imageFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  ) : (
                    <span>Using currently saved cover image</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Replace Image</span>
                  </button>

                  {imageFile && (
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{mode === 'edit' ? 'Revert' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-700 shadow-xs ring-1 ring-zinc-200">
                <UploadCloud className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-zinc-900">
                Drag and drop your cover image here
              </p>
              <p className="mt-1 text-xs text-slate-500">or browse from your computer</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-pink-600"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Select Image</span>
              </button>
            </div>
          )}
        </div>

        {errors.image && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{errors.image}</p>
        )}
      </div>

      <div>
        <label htmlFor={descriptionId} className="block text-sm font-medium text-zinc-900">
          Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id={descriptionId}
          name="description"
          rows={9}
          value={description}
          maxLength={POST_LIMITS.descriptionMax}
          onChange={(event) => {
            setDescription(event.target.value);
            if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder="Write the full blog post content here. Blank lines separate paragraphs."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? `${descriptionId}-error` : `${descriptionId}-hint`}
          className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-3 text-sm leading-relaxed text-zinc-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            errors.description
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-200'
          }`}
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {errors.description ? (
            <p id={`${descriptionId}-error`} className="text-xs font-medium text-red-600">
              {errors.description}
            </p>
          ) : (
            <p id={`${descriptionId}-hint`} className="text-xs text-slate-500">
              Minimum {POST_LIMITS.descriptionMin} characters.
            </p>
          )}
          <span className="text-xs text-slate-400">
            {description.trim().length}/{POST_LIMITS.descriptionMax}
          </span>
        </div>
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:items-center">
        <Link
          href={mode === 'edit' && initialPost ? `/posts/${initialPost.id}` : '/'}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Cancel</span>
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? mode === 'create'
              ? 'Publishing Post...'
              : 'Saving Changes...'
            : mode === 'create'
              ? 'Publish Blog Post'
              : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
