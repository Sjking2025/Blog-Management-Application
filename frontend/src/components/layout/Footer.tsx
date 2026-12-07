export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p className="font-serif text-base font-medium text-zinc-900">
          Inkwell Blog Management System
        </p>
        <p>Built with Next.js, Express.js, and MySQL</p>
      </div>
    </footer>
  );
}
