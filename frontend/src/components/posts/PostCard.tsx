'use client';

import Link from 'next/link';
import { ArrowUpRight, Calendar, Pencil, Trash2 } from 'lucide-react';
import { resolvePostImageUrl } from '@/lib/api/postsApi';
import { estimateReadingTime, formatPublishDate } from '@/lib/utils/formatDate';
import type { BlogPost } from '@/types/post';

interface PostCardProps {
  post: BlogPost;
  onRequestDelete: (post: BlogPost) => void;
}

export function PostCard({ post, onRequestDelete }: PostCardProps) {
  const imageSrc = resolvePostImageUrl(post.imageUrl);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md">
      <Link
        href={`/posts/${post.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-zinc-100"
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No cover image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-pink-600" aria-hidden="true" />
            <time dateTime={post.publishDate}>{formatPublishDate(post.publishDate)}</time>
          </span>
          <span aria-hidden="true">&middot;</span>
          <span>{estimateReadingTime(post.description)}</span>
        </div>

        <h2 className="mt-2.5 font-serif text-xl leading-snug font-semibold text-zinc-950">
          <Link
            href={`/posts/${post.id}`}
            className="line-clamp-2 transition-colors hover:text-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
          >
            {post.title}
          </Link>
        </h2>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {post.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
          <Link
            href={`/posts/${post.id}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 transition-colors hover:text-pink-600"
          >
            <span>Read article</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/posts/${post.id}/edit`}
              aria-label={`Edit "${post.title}"`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Link>

            <button
              type="button"
              onClick={() => onRequestDelete(post)}
              aria-label={`Delete "${post.title}"`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
