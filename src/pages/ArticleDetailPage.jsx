import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Share2, Check, ShieldAlert, ChevronRight } from 'lucide-react';
import { fetchArticleByShortId, fetchArticles } from '../services/firebase';
import { defaultArticles, defaultProfile } from '../data/defaultData';
import { useAuth } from '../context/AuthContext';
import { usePageSEO } from '../hooks/usePageSEO';
import InteractionBar from '../components/InteractionBar';
import ProseContent from '../components/ProseContent';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [article, setArticle] = useState(null);
  const [nextArticle, setNextArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setReadProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  usePageSEO({
    title: article?.title ? article.title : 'Detail Artikel',
    description: article?.summary || 'Artikel oleh Hiras Parasian',
    image: article?.coverImage || 'https://www.hiras.my.id/icon-512.png',
    type: 'article',
  });

  useEffect(() => {
    const loadArticle = async () => {
      setLoading(true);
      try {
        // First try to fetch from Firestore by shortId
        const [cloudArticle, allArticles] = await Promise.all([
          fetchArticleByShortId(id),
          fetchArticles(true),
        ]);
        const current = cloudArticle || defaultArticles.find((a) => a.shortId === id || a.id === id) || null;
        setArticle(current);

        const pool = Array.isArray(allArticles) && allArticles.length > 0
          ? allArticles
          : defaultArticles.filter((a) => a.status === 'terbit');
        if (current && pool.length > 1) {
          const idx = pool.findIndex((a) => a.id === current.id || a.shortId === current.shortId);
          const candidate = idx >= 0 ? pool[(idx + 1) % pool.length] : pool.find((a) => a.id !== current.id);
          setNextArticle(candidate && candidate.id !== current.id ? candidate : null);
        } else {
          setNextArticle(null);
        }
      } catch (err) {
        console.warn('Error fetching article:', err);
        const found = defaultArticles.find(
          (a) => a.shortId === id || a.id === id
        );
        setArticle(found || null);
        setNextArticle(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadArticle();
    }
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Memuat konten artikel...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Artikel Tidak Ditemukan
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Tautan artikel dengan ID <span className="font-mono text-orange-700 dark:text-orange-400">/{id}</span> mungkin telah dipindahkan atau belum dipublikasikan.
        </p>
        <Link
          to="/artikel"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-orange-700 text-white text-sm font-medium hover:bg-orange-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Katalog Artikel</span>
        </Link>
      </div>
    );
  }

  // If article is draft and viewer is not admin
  if (article.status === 'draf' && !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
          <ShieldAlert size={24} aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Artikel Masih Berupa Draf
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Artikel ini belum dipublikasikan untuk umum oleh Hiras Parasian.
        </p>
        <Link to="/artikel" className="text-sm text-orange-700 dark:text-orange-400 underline">
          Kembali ke Daftar Artikel
        </Link>
      </div>
    );
  }

  const tagsArray = Array.isArray(article.tags)
    ? article.tags
    : (article.tags || '').split(',').map((t) => t.trim()).filter(Boolean);

  const plainText = (article.content || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;

  return (
    <>
      {/* Subtle 2px Terracotta Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-orange-700 dark:bg-orange-400 transition-[width] duration-75"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-8">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/artikel"
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Semua Artikel</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-orange-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            title="Salin tautan artikel"
          >
            {copied ? <Check size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> : <Share2 size={13} aria-hidden="true" />}
            <span>{copied ? 'Tautan Disalin!' : 'Bagikan'}</span>
          </button>
        </div>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <Clock size={13} aria-hidden="true" />
              <span>{article.readTime || '3 menit'}</span>
            </span>
            {wordCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{wordCount} kata</span>
              </>
            )}
            <span aria-hidden="true">/</span>
            <span className="font-mono text-orange-700 dark:text-orange-400">ID: {article.shortId || article.id}</span>
            {article.status === 'draf' && (
              <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 font-sans">
                Pratinjau Draf Admin
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 leading-tight tracking-tight">
            {article.title}
          </h1>

          {article.summary && (
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal max-w-[70ch]">
              {article.summary}
            </p>
          )}

          <div className="flex items-center gap-1.5 flex-wrap pt-2">
            {tagsArray.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {/* Hero Banner Image */}
        {article.coverImage && (
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Render Tiptap HTML Content (65-75ch optimal reading measure) */}
        <ProseContent
          html={article.content || '<p>Konten belum tersedia.</p>'}
          className="pt-6 border-t border-zinc-200 dark:border-zinc-800"
        />

        {/* Google-auth Like & Save Bar */}
        <InteractionBar type="article" contentId={article.id} />

        {/* Author Profile Footer Card */}
        <div className="mt-12 p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-orange-700 flex items-center justify-center text-white font-bold text-lg shrink-0">
            HP
          </div>
          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                {defaultProfile.name}
              </h3>
              <span className="text-[11px] font-mono text-orange-800 dark:text-orange-300 bg-orange-50 dark:bg-orange-950 px-2 py-0.5 rounded border border-orange-200/70 dark:border-orange-900">
                Penulis
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {defaultProfile.bio}
            </p>
            <div className="pt-2 flex items-center justify-center sm:justify-start gap-3">
              <Link to="/me" className="text-xs font-semibold text-orange-700 dark:text-orange-400 hover:underline py-1">
                Lihat profil &amp; kontak di /me
              </Link>
            </div>
          </div>
        </div>

        {/* Next / Other Article Navigation */}
        {nextArticle && (
          <Link
            to={`/artikel/${nextArticle.shortId || nextArticle.id}`}
            className="group flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-orange-700/40 dark:hover:border-orange-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            <div className="space-y-1 min-w-0">
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                Tulisan Lainnya
              </span>
              <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-200 truncate">
                {nextArticle.title}
              </h3>
            </div>
            <ChevronRight
              size={18}
              aria-hidden="true"
              className="text-zinc-400 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all shrink-0"
            />
          </Link>
        )}
      </article>
    </>
  );
}
