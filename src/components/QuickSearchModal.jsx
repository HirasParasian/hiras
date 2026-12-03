import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, BookOpen, PenTool, Code2, ChevronRight } from 'lucide-react';
import { defaultBooks, defaultArticles } from '../data/defaultData';
import { fetchBooks, fetchArticles, fetchProjects } from '../services/firebase';

export default function QuickSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [books, setBooks] = useState(defaultBooks);
  const [articles, setArticles] = useState(defaultArticles.filter((a) => a.status === 'terbit'));
  const [projects, setProjects] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);

    if (!loaded) {
      Promise.all([fetchBooks(), fetchArticles(true), fetchProjects()])
        .then(([cloudBooks, cloudArticles, cloudProjects]) => {
          if (Array.isArray(cloudBooks) && cloudBooks.length > 0) setBooks(cloudBooks);
          if (Array.isArray(cloudArticles)) setArticles(cloudArticles);
          if (Array.isArray(cloudProjects)) setProjects(cloudProjects);
          setLoaded(true);
        })
        .catch(() => setLoaded(true));
    }

    return () => clearTimeout(focusTimer);
  }, [isOpen, loaded]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...articles.slice(0, 2).map((a) => ({
          id: `art-${a.id}`,
          type: 'Artikel',
          title: a.title,
          subtitle: a.readTime || '3 menit',
          to: `/artikel/${a.shortId || a.id}`,
          icon: PenTool,
        })),
        ...projects.slice(0, 2).map((p) => ({
          id: `prj-${p.id}`,
          type: 'Proyek',
          title: p.title,
          subtitle: p.category === 'kerja' ? 'Kerjaan Utama' : 'Proyek Mandiri',
          to: `/proyek/${p.slug || p.id}`,
          icon: Code2,
        })),
        ...books.slice(0, 2).map((b) => ({
          id: `book-${b.id}`,
          type: 'Buku',
          title: b.title,
          subtitle: b.author,
          to: '/list-book',
          icon: BookOpen,
        })),
      ];
    }

    const matchedArticles = articles
      .filter((a) =>
        `${a.title || ''} ${a.summary || ''} ${Array.isArray(a.tags) ? a.tags.join(' ') : ''}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 4)
      .map((a) => ({
        id: `art-${a.id}`,
        type: 'Artikel',
        title: a.title,
        subtitle: a.readTime || '3 menit',
        to: `/artikel/${a.shortId || a.id}`,
        icon: PenTool,
      }));

    const matchedProjects = projects
      .filter((p) =>
        `${p.title || ''} ${p.description || ''} ${p.tech || ''}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 4)
      .map((p) => ({
        id: `prj-${p.id}`,
        type: 'Proyek',
        title: p.title,
        subtitle: p.category === 'kerja' ? 'Kerjaan Utama' : 'Proyek Mandiri',
        to: `/proyek/${p.slug || p.id}`,
        icon: Code2,
      }));

    const matchedBooks = books
      .filter((b) =>
        `${b.title || ''} ${b.author || ''} ${b.genre || ''}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 4)
      .map((b) => ({
        id: `book-${b.id}`,
        type: 'Buku',
        title: b.title,
        subtitle: b.author,
        to: '/list-book',
        icon: BookOpen,
      }));

    return [...matchedArticles, ...matchedProjects, ...matchedBooks].slice(0, 8);
  }, [query, articles, projects, books]);

  const handleSelect = (item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-zinc-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <Search size={18} className="text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Cari buku, artikel, atau proyek..."
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
              Tidak ada hasil untuk "{query}".
            </p>
          ) : (
            <div className="space-y-1">
              <p className="px-3 pt-1 pb-1.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {query.trim() ? `Hasil (${results.length})` : 'Akses Cepat'}
              </p>
              {results.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-orange-50 dark:bg-orange-950/50 text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isActive
                            ? 'bg-orange-700 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{item.title}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {item.type} · {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      size={15}
                      aria-hidden="true"
                      className={`shrink-0 ${isActive ? 'text-orange-700 dark:text-orange-400' : 'text-zinc-400'}`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-[#f9f8f6] dark:bg-zinc-950/60 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
          <span>↑↓ pilih · Enter buka</span>
          <span>Esc tutup</span>
        </div>
      </div>
    </div>
  );
}
