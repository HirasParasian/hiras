import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Film } from 'lucide-react';

export default function Footer() {
  const [secretClicks, setSecretClicks] = useState(0);
  const [secretUnlocked, setSecretUnlocked] = useState(false);

  useEffect(() => {
    let buffer = '';
    const handleKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key && e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-6);
        if (buffer === 'fancam') {
          setSecretUnlocked(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopyrightClick = () => {
    const next = secretClicks + 1;
    setSecretClicks(next);
    if (next >= 5) {
      setSecretUnlocked(true);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full border-t border-zinc-200 dark:border-zinc-800 py-8 mt-auto text-xs text-zinc-600 dark:text-zinc-400 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
          <span
            onClick={handleCopyrightClick}
            className="text-zinc-600 dark:text-zinc-400 select-none cursor-default"
          >
            &copy; {new Date().getFullYear()} Hiras Parasian.
          </span>
          <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Beranda</Link>
            <Link to="/list-book" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Daftar Buku</Link>
            <Link to="/artikel" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Artikel</Link>
            <Link to="/me" className="text-zinc-600 dark:text-zinc-400 hover:text-orange-700 dark:hover:text-orange-400 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded">Kontak</Link>
            {secretUnlocked && (
              <Link
                to="/fancam-list"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-medium hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
              >
                <Film size={11} aria-hidden="true" />
                <span>Arsip Konser</span>
              </Link>
            )}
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
