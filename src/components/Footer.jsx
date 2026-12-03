import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full border-t border-zinc-200 dark:border-zinc-800 py-8 mt-auto text-xs text-zinc-600 dark:text-zinc-400 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
          <span className="text-zinc-600 dark:text-zinc-400">&copy; {new Date().getFullYear()} Hiras Parasian.</span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Beranda</Link>
            <Link to="/list-book" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Daftar Buku</Link>
            <Link to="/artikel" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Artikel</Link>
            <Link to="/me" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Kontak</Link>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          title="Kembali ke atas"
        >
          <span>Ke Atas</span>
          <ArrowUp size={13} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
