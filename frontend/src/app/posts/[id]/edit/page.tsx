'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { PostForm } from '@/components/posts/PostForm';
import { fetchPostById } from '@/lib/api/postsApi';
import type { BlogPost } from '@/types/post';

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-5 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="h-9 w-72 animate-pulse rounded bg-zinc-200" />
        <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-white" />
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
          Cannot edit blog post
        </h1>
        <p className="mt-2 text-sm text-red-800">
          {errorMessage || 'The requested post could not be found.'}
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/posts/${post.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to article</span>
        </Link>

        <p className="mt-4 text-xs font-semibold tracking-widest text-pink-600 uppercase">
          Edit Article
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Update Blog Post
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Modify the title, publish date, cover image, or content below.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8">
        <PostForm mode="edit" initialPost={post} />
      </div>
    </div>
  );
}
