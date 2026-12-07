import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PostListClient } from '@/components/posts/PostListClient';

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-pink-600 uppercase">
            Editorial Publication
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
            Stories, Engineering &amp; Design Notes
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Browse published articles, inspect full stories, or craft and manage posts backed by
            Express.js and MySQL.
          </p>
        </div>

        <Link
          href="/posts/new"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-pink-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Publish New Post</span>
        </Link>
      </section>

      <PostListClient />
    </div>
  );
}
