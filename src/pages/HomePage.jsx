import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  PenTool,
  Bookmark,
  MapPin,
  Globe,
  Briefcase,
  Code2,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { defaultProfile, defaultBooks, defaultArticles } from '../data/defaultData';
import { fetchBooks, fetchArticles, fetchProjects, fetchSiteStats, fetchBioProfile } from '../services/firebase';
import { getDynamicStats } from '../utils/stats';
import { usePageSEO } from '../hooks/usePageSEO';
import KoalaMascot from '../components/KoalaMascot';

/**
 * Animates numeric stat values smoothly on mount while preserving non-numeric suffixes (e.g. "+").
 */
function AnimatedStatValue({ value }) {
  const stringVal = String(value ?? '');
  const match = stringVal.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';

  const [displayNum, setDisplayNum] = useState(() => {
    if (target === null) return 0;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return target;
    }
    return 0;
  });

  useEffect(() => {
    if (target === null) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayNum(target);
      return;
    }

    let frameId;
    const duration = 550;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  if (target === null) return <>{stringVal}</>;
  return <>{`${displayNum}${suffix}`}</>;
}

export default function HomePage() {
  usePageSEO({
    title: 'Personal Web & Catatan',
    description: 'Website pribadi Hiras Parasian: catatan buku bacaan, artikel rekayasa perangkat lunak, portofolio proyek, dan arsip fancam konser.',
    url: 'https://www.hiras.my.id/',
  });

  const [books, setBooks] = useState(defaultBooks);
  const [articles, setArticles] = useState(defaultArticles);
  const [projects, setProjects] = useState([]);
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
        const [cloudBooks, cloudArticles, cloudProjects, cloudStats, cloudProfile] = await Promise.all([
          fetchBooks(),
          fetchArticles(true),
          fetchProjects(),
          fetchSiteStats(),
          fetchBioProfile(),
        ]);
        if (Array.isArray(cloudBooks) && cloudBooks.length > 0) setBooks(cloudBooks);
        if (Array.isArray(cloudArticles)) setArticles(cloudArticles);
        if (Array.isArray(cloudProjects)) setProjects(cloudProjects);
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
  const featuredProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length > 0 ? featured : projects).slice(0, 2);
  }, [projects]);

  const dynamicStats = getDynamicStats({
    booksCount: books.length,
    articlesCount: publishedArticles.length,
    completedProjects: siteStats.completedProjects || '20+',
  });

  const statusNotes = useMemo(() => {
    const base = profile.statusBadge || profile.status || defaultProfile.statusBadge;
    const notes = [base];
    if (currentlyReading[0]?.title) {
      notes.push(`Sedang membaca: ${currentlyReading[0].title}`);
    }
    if (publishedArticles[0]?.title) {
      notes.push(`Tulisan terbaru: ${publishedArticles[0].title}`);
    }
    return [...new Set(notes.filter(Boolean))];
  }, [profile.statusBadge, profile.status, currentlyReading, publishedArticles]);

  const [noteIdx, setNoteIdx] = useState(0);

  useEffect(() => {
    if (statusNotes.length <= 1) return;
    const timer = setInterval(() => {
      setNoteIdx((prev) => (prev + 1) % statusNotes.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [statusNotes.length]);

  const activeNote = statusNotes[noteIdx % statusNotes.length] || defaultProfile.statusBadge;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-14 sm:space-y-20">
      {/* Hero Introduction */}
      <section className="space-y-6">
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-6 sm:gap-10">
          <div className="space-y-4 flex-1 min-w-0">
            <div className="hero-stagger-1 min-h-[20px] flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-700 dark:bg-orange-400 shrink-0" aria-hidden="true" />
              <p key={activeNote} className="status-note-enter truncate">
                {activeNote}
              </p>
            </div>
            <h1 className="hero-stagger-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
              Halo, Saya{' '}
              <span className="ink-underline text-orange-700 dark:text-orange-400">
                {profile.name || defaultProfile.name}
              </span>
              .
            </h1>
            <p className="hero-stagger-3 text-base sm:text-xl text-zinc-700 dark:text-zinc-300 font-normal max-w-2xl leading-relaxed">
              {profile.bio || defaultProfile.bio}
            </p>
          </div>

          <div className="hero-stagger-2 self-start sm:self-center shrink-0">
            <KoalaMascot />
          </div>
        </div>

        <div className="hero-stagger-4 flex flex-wrap items-center gap-3 pt-1">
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
                      <AnimatedStatValue value={stat.value} />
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

        {publishedArticles.length > 0 ? (
          <div className="space-y-4">
            {/* Lead Featured Article */}
            {(() => {
              const lead = publishedArticles[0];
              return (
                <Link
                  to={`/artikel/${lead.shortId || lead.id}`}
                  className="group flex flex-col sm:flex-row sm:items-stretch justify-between gap-5 p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-orange-700/40 dark:hover:border-orange-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                >
                  <div className="flex flex-col justify-between gap-3 flex-1 min-w-0">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                        <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900 font-sans font-medium">
                          {Array.isArray(lead.tags) && lead.tags[0] ? lead.tags[0] : 'Catatan'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400">
                          <Clock size={12} aria-hidden="true" />
                          {lead.readTime || '3 menit'}
                        </span>
                        {lead.date && (
                          <span className="text-zinc-500 dark:text-zinc-400">
                            · {lead.date}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-lg sm:text-xl text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-200 leading-snug">
                        {lead.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 max-w-2xl leading-relaxed">
                        {lead.summary || 'Catatan dan tulisan terbaru seputar rekayasa perangkat lunak, buku, dan hal-hal yang sedang saya pelajari.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-medium text-orange-700 dark:text-orange-400 pt-1">
                      <span>Baca tulisan</span>
                      <ChevronRight
                        size={14}
                        aria-hidden="true"
                        className="group-hover:translate-x-0.5 transition-transform duration-200"
                      />
                    </div>
                  </div>

                  {lead.coverImage && (
                    <div className="w-full sm:w-52 aspect-video sm:aspect-[16/10] rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
                      <img
                        src={lead.coverImage}
                        alt={lead.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                  )}
                </Link>
              );
            })()}

            {/* Additional Articles Ledger */}
            {publishedArticles.length > 1 && (
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                {publishedArticles.slice(1, 4).map((art) => (
                  <Link
                    key={art.id}
                    to={`/artikel/${art.shortId || art.id}`}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-700"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                        <span>{art.readTime || '3 menit'}</span>
                        <span aria-hidden="true">/</span>
                        <span className="text-orange-700 dark:text-orange-400 font-sans font-medium">
                          {Array.isArray(art.tags) && art.tags[0] ? art.tags[0] : 'Teknologi'}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-200 leading-snug">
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
            )}
          </div>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 py-6 border-y border-zinc-200 dark:border-zinc-800">
            Belum ada artikel yang diterbitkan saat ini.
          </p>
        )}
      </section>

      {/* Featured Projects Preview */}
      {featuredProjects.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Proyek Pilihan
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                Beberapa karya mandiri dan sistem yang pernah saya bangun.
              </p>
            </div>

            <Link
              to="/proyek"
              className="text-xs sm:text-sm font-medium text-orange-700 dark:text-orange-400 hover:underline shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
            >
              Semua Proyek
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredProjects.map((project) => {
              const techList = project.tech
                ? project.tech.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3)
                : [];
              return (
                <Link
                  key={project.id}
                  to={`/proyek/${project.slug || project.id}`}
                  className="group flex flex-col justify-between gap-4 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-orange-700/40 dark:hover:border-orange-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                >
                  <div className="space-y-3">
                    {project.image && (
                      <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-orange-700 dark:text-orange-400 font-sans font-medium">
                          {project.category === 'kerja' ? 'Kerjaan Utama' : 'Proyek Mandiri'}
                        </span>
                        {project.year && (
                          <span className="text-zinc-600 dark:text-zinc-400">{project.year}</span>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-200 leading-snug">
                        {project.title}
                      </h3>

                      {project.description && (
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {project.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex flex-wrap gap-1.5">
                      {techList.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 dark:text-orange-400 shrink-0">
                      <span>Detail</span>
                      <ChevronRight size={13} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform duration-200" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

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
