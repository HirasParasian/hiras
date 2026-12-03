import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  PenTool,
  Bookmark,
  MapPin,
  Globe,
  Briefcase,
  Code2,
} from 'lucide-react';
import { defaultProfile, defaultBooks, defaultArticles } from '../data/defaultData';
import { fetchBooks, fetchArticles, fetchSiteStats, fetchBioProfile } from '../services/firebase';
import { getDynamicStats } from '../utils/stats';
import { usePageSEO } from '../hooks/usePageSEO';
import KoalaMascot from '../components/KoalaMascot';

export default function HomePage() {
  usePageSEO({
    title: 'Personal Web & Catatan',
    description: 'Website pribadi Hiras Parasian: catatan buku bacaan, artikel rekayasa perangkat lunak, portofolio proyek, dan arsip fancam konser.',
    url: 'https://www.hiras.my.id/',
  });

  const [books, setBooks] = useState(defaultBooks);
  const [articles, setArticles] = useState(defaultArticles);
  const [profile, setProfile] = useState(() => {
    try {
      const cached = localStorage.getItem('hiras_bio_profile');
      return cached ? { ...defaultProfile, ...JSON.parse(cached) } : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });
  const [siteStats, setSiteStats] = useState(() => {
    try {
      const cached = localStorage.getItem('hiras_site_stats');
      return cached ? JSON.parse(cached) : { completedProjects: '20+' };
    } catch {
      return { completedProjects: '20+' };
    }
  });

  useEffect(() => {
    const loadHighlights = async () => {
      try {
        const [cloudBooks, cloudArticles, cloudStats, cloudProfile] = await Promise.all([
          fetchBooks(),
          fetchArticles(true),
          fetchSiteStats(),
          fetchBioProfile(),
        ]);
        if (Array.isArray(cloudBooks) && cloudBooks.length > 0) setBooks(cloudBooks);
        if (Array.isArray(cloudArticles)) setArticles(cloudArticles);
        if (cloudStats && cloudStats.completedProjects) setSiteStats(cloudStats);
        if (cloudProfile && cloudProfile.name) setProfile((prev) => ({ ...prev, ...cloudProfile }));
      } catch (err) {
        console.warn('Using default highlights:', err);
      }
    };
    loadHighlights();
  }, []);

  const sortedBooks = [...books].sort((a, b) => {
    // Buku fisik tampil lebih dulu dari buku online
    if (a.format === 'fisik' && b.format !== 'fisik') return -1;
    if (a.format !== 'fisik' && b.format === 'fisik') return 1;
    return 0;
  });

  const currentlyReading = sortedBooks.filter((b) => b.status === 'Sedang Dibaca').slice(0, 2);
  const recentBooks = sortedBooks.slice(0, 4);
  const publishedArticles = articles.filter((a) => a.status === 'terbit');

  const dynamicStats = getDynamicStats({
    booksCount: books.length,
    articlesCount: publishedArticles.length,
    completedProjects: siteStats.completedProjects || '20+',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-14 sm:space-y-20">
      {/* Hero Introduction */}
      <section className="space-y-6 hero-enter">
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-6 sm:gap-10">
          <div className="space-y-4 flex-1 min-w-0">
            <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
              {profile.statusBadge || profile.status || defaultProfile.statusBadge}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
              Halo, Saya{' '}
              <span className="text-orange-700 dark:text-orange-400">
                {profile.name || defaultProfile.name}
              </span>
              .
            </h1>
            <p className="text-base sm:text-xl text-zinc-700 dark:text-zinc-300 font-normal max-w-2xl leading-relaxed">
              {profile.bio || defaultProfile.bio}
            </p>
          </div>

          <div className="self-start sm:self-center shrink-0">
            <KoalaMascot />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/list-book"
            className="flex items-center gap-2 px-4 min-h-[44px] rounded-lg bg-orange-700 hover:bg-orange-800 text-white font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Lihat Rak Buku</span>
          </Link>

          <Link
            to="/artikel"
            className="flex items-center gap-2 px-4 min-h-[44px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            <PenTool size={16} aria-hidden="true" />
            <span>Baca Artikel</span>
          </Link>

          <Link
            to="/me"
            className="flex items-center px-3 min-h-[44px] rounded-lg text-zinc-700 dark:text-zinc-300 hover:text-orange-700 dark:hover:text-orange-400 text-sm font-medium underline-offset-4 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            Tentang &amp; Kontak
          </Link>
        </div>

        {/* Interactive Notebook Index / Ledger */}
        <dl className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 grid grid-cols-2 sm:grid-cols-4 overflow-hidden">
          {dynamicStats.map((stat, idx) => {
            const meta = [
              { to: '/list-book', icon: BookOpen, border: 'border-r border-b sm:border-b-0' },
              { to: '/artikel', icon: PenTool, border: 'border-b sm:border-b-0 sm:border-r' },
              { to: '/me', icon: Briefcase, border: 'border-r' },
              { to: '/proyek', icon: Code2, border: '' },
            ][idx] || { to: '/me', icon: BookOpen, border: '' };
            const Icon = meta.icon;

            return (
              <div
                key={stat.label || idx}
                className={`border-zinc-200 dark:border-zinc-800 ${meta.border}`}
              >
                <Link
                  to={meta.to}
                  className="group flex flex-col justify-between gap-2 p-4 sm:px-5 sm:py-4 h-full min-h-[44px] hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <dd className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-mono tabular-nums group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors">
                      {stat.value}
                    </dd>
                    <span className="p-1.5 rounded-md bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                  </div>
                  <dt className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {stat.label}
                  </dt>
                </Link>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Currently Reading Highlight */}
      {currentlyReading.length > 0 && (
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Bookmark size={16} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Sedang Aktif Dibaca
              </h2>
            </div>
            <Link
              to="/list-book"
              className="text-xs font-medium text-orange-700 dark:text-orange-400 hover:underline py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
            >
              Semua Buku
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentlyReading.map((book) => (
              <div
                key={book.id}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#f9f8f6] dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800"
              >
                <div className="w-14 h-20 rounded-md bg-zinc-200 dark:bg-zinc-800 overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700">
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-orange-50 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900">
                    {book.genre}
                  </span>
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 leading-snug">
                    {book.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{book.author}</p>
                  {book.notes && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 italic line-clamp-2 pt-1">
                      "{book.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Published Articles (Editorial List) */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Artikel Terbaru
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Tulisan yang saya publikasikan.
            </p>
          </div>

          <Link
            to="/artikel"
            className="text-xs sm:text-sm font-medium text-orange-700 dark:text-orange-400 hover:underline shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
          >
            Semua Artikel
          </Link>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
          {publishedArticles.slice(0, 4).map((art) => (
            <Link
              key={art.id}
              to={`/artikel/${art.shortId || art.id}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/50 -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  <span>{art.readTime || '3 menit'}</span>
                  <span aria-hidden="true">/</span>
                  <span className="text-orange-700 dark:text-orange-400 font-sans font-medium">
                    {Array.isArray(art.tags) ? art.tags[0] : 'Teknologi'}
                  </span>
                </div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors leading-snug">
                  {art.title}
                </h3>
                {art.summary && (
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 max-w-2xl">
                    {art.summary}
                  </p>
                )}
              </div>
              {art.coverImage && (
                <div className="w-full sm:w-28 aspect-video rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
                  <img
                    src={art.coverImage}
                    alt={art.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Book Shelf Grid Preview */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Koleksi Buku Bacaan
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Buku cetak fisik dan buku online yang sedang dan telah saya baca.
            </p>
          </div>

          <Link
            to="/list-book"
            className="text-xs sm:text-sm font-medium text-orange-700 dark:text-orange-400 hover:underline shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
          >
            Buka Rak Lengkap
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {recentBooks.map((book) => (
            <Link
              key={book.id}
              to="/list-book"
              className="group flex flex-col p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-orange-700 dark:hover:border-orange-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            >
              <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 mb-2.5 relative">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-950/85 text-white">
                  {book.status}
                </span>
                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-zinc-950/85 text-zinc-100 flex items-center gap-1">
                  {book.format === 'fisik' ? (
                    <>
                      <MapPin size={10} className="text-emerald-400" aria-hidden="true" />
                      <span>Fisik</span>
                    </>
                  ) : (
                    <>
                      <Globe size={10} className="text-orange-400" aria-hidden="true" />
                      <span>Online</span>
                    </>
                  )}
                </span>
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors">
                {book.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">{book.author}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
