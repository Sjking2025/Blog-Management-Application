'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Feather, Plus } from 'lucide-react';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white transition-colors group-hover:bg-pink-600">
            <Feather className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-semibold tracking-tight">Inkwell</span>
            <span className="text-[11px] font-medium tracking-widest text-slate-500 uppercase">
              Editorial Studio
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/"
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              pathname === '/'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-slate-600 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
          >
            All Posts
          </Link>

          <Link
            href="/posts/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Post</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
