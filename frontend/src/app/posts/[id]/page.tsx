'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
import { DeleteConfirmModal } from '@/components/posts/DeleteConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';
import { deletePost, fetchPostById, resolvePostImageUrl } from '@/lib/api/postsApi';
import { estimateReadingTime, formatPublishDate } from '@/lib/utils/formatDate';
import type { BlogPost } from '@/types/post';

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPost() {
      if (!params?.id) return;
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchPostById(params.id);
        if (active) setPost(data);
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : 'Unable to load this blog post.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadPost();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const handleConfirmDelete = async () => {
    if (!post) return;
    setIsDeleting(true);
    try {
      await deletePost(post.id);
      showToast(`Deleted "${post.title}".`);
      router.push('/');
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete post.';
      showToast(message, 'error');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-5 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-zinc-200" />
        <div className="aspect-[16/9] w-full animate-pulse rounded-xl bg-zinc-200" />
        <div className="space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-zinc-200" />
          <div className="h-4 w-full animate-pulse rounded bg-zinc-200" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (errorMessage || !post) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-red-950">
          Blog post unavailable
        </h1>
        <p className="mt-2 text-sm text-red-800">
          {errorMessage || 'The requested article could not be found.'}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-pink-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Homepage</span>
        </Link>
      </div>
    );
  }

  const imageSrc = resolvePostImageUrl(post.imageUrl);
  const paragraphs = post.description
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all posts</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
            <Calendar className="h-4 w-4 text-pink-600" aria-hidden="true" />
            <time dateTime={post.publishDate}>{formatPublishDate(post.publishDate)}</time>
          </span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>{estimateReadingTime(post.description)}</span>
          </span>
        </div>

        <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-zinc-950 sm:text-5xl">
          {post.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-zinc-200 py-3.5">
          <Link
            href={`/posts/${post.id}/edit`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit Post</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-red-200 bg-red-50/70 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Post</span>
          </button>
        </div>
      </div>

      {imageSrc && (
        <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
          <img
            src={imageSrc}
            alt={post.title}
            className="max-h-[480px] w-full object-cover"
          />
        </figure>
      )}

      <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 sm:p-10">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-base leading-8 text-zinc-800 sm:text-lg">
            {paragraph}
          </p>
        ))}
      </div>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        postTitle={post.title}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </article>
  );
}
