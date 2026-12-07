'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowUpDown, BookOpen, Plus, RefreshCw, Search } from 'lucide-react';
import { DeleteConfirmModal } from '@/components/posts/DeleteConfirmModal';
import { PostCard } from '@/components/posts/PostCard';
import { useToast } from '@/components/ui/ToastProvider';
import { deletePost, fetchPosts } from '@/lib/api/postsApi';
import type { BlogPost } from '@/types/post';

export function PostListClient() {
  const { showToast } = useToast();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPosts = useCallback(async (search: string, sort: 'newest' | 'oldest') => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchPosts({ search, sort });
      setPosts(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load blog posts. Ensure the backend API and MySQL are running.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPosts(searchQuery, sortOrder);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, sortOrder, loadPosts]);

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;

    setIsDeleting(true);
    try {
      await deletePost(postToDelete.id);
      setPosts((prev) => prev.filter((item) => item.id !== postToDelete.id));
      showToast(`Deleted "${postToDelete.title}".`);
      setPostToDelete(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete the selected blog post.';
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search posts by title or content..."
            aria-label="Search blog posts"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 pr-4 pl-10 text-sm text-zinc-950 placeholder:text-slate-400 focus:border-zinc-900 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="inline-flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <label htmlFor="sort-order" className="sr-only">
              Sort posts by publish date
            </label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as 'newest' | 'oldest')}
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <span className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </span>
        </div>
      </section>

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center sm:p-8"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-serif text-xl font-semibold text-red-950">
            Could not load blog posts
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-red-800">{loadError}</p>
          <button
            type="button"
            onClick={() => loadPosts(searchQuery, sortOrder)}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Connection</span>
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white"
            >
              <div className="aspect-[16/10] animate-pulse bg-zinc-200" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-28 animate-pulse rounded bg-zinc-200" />
                <div className="h-6 w-4/5 animate-pulse rounded bg-zinc-200" />
                <div className="h-4 w-full animate-pulse rounded bg-zinc-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-700">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-zinc-950">
            {searchQuery.trim() ? 'No matching posts found' : 'No blog posts published yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {searchQuery.trim()
              ? 'Try clearing your search filter or exploring another keyword.'
              : 'Create your first editorial article with a title, cover image, publish date, and story.'}
          </p>
          {searchQuery.trim() ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Clear Search
            </button>
          ) : (
            <Link
              href="/posts/new"
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Write First Post</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onRequestDelete={setPostToDelete} />
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(postToDelete)}
        postTitle={postToDelete?.title ?? ''}
        isDeleting={isDeleting}
        onCancel={() => setPostToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
