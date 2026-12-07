import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PostForm } from '@/components/posts/PostForm';

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all posts</span>
        </Link>

        <p className="mt-4 text-xs font-semibold tracking-widest text-pink-600 uppercase">
          Create Article
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Publish a New Blog Post
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add a headline, upload a cover image, set the publish date, and write your article.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8">
        <PostForm mode="create" />
      </div>
    </div>
  );
}
