import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Bookmark } from 'lucide-react';
import { fetchArticles, fetchUserInteractions } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { usePageSEO } from '../hooks/usePageSEO';

export default function ArticlesPage() {
  usePageSEO({
    title: 'Artikel & Tulisan',
    description: 'Kumpulan artikel dan tulisan seputar rekayasa perangkat lunak, arsitektur web modern, dan refleksi teknologi oleh Hiras Parasian.',
    url: 'https://www.hiras.my.id/artikel',
  });

  const { currentUser } = useAuth();
  const [articles, setArticles] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('Semua');

  useEffect(() => {
    const loadArticles = async () => {
      try {
        const cloudArticles = await fetchArticles(true);
        if (Array.isArray(cloudArticles)) {
          setArticles(cloudArticles);
        }
      } catch (err) {
        console.warn('Error loading articles from Firestore:', err);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) {
      setSavedIds([]);
      return;
    }
    fetchUserInteractions(currentUser.uid).then((data) => {
      setSavedIds(Array.isArray(data.savedArticles) ? data.savedArticles : []);
    });
  }, [currentUser?.uid]);

  // Filter only published articles for public view
  const publishedArticles = articles.filter((a) => a.status === 'terbit');

  // Extract all unique tags
  const allTags = [
    'Semua',
    ...(savedIds.length > 0 ? ['Disimpan'] : []),
    ...new Set(
      publishedArticles.flatMap((a) =>
        Array.isArray(a.tags) ? a.tags : (a.tags || '').split(',').map((t) => t.trim()).filter(Boolean)
      )
    ),
  ];

  const filteredArticles = publishedArticles.filter((art) => {
    const matchSearch =
      art.title.toLowerCase().includes(search.toLowerCase()) ||
      (art.summary && art.summary.toLowerCase().includes(search.toLowerCase()));

    const tagsArray = Array.isArray(art.tags)
      ? art.tags
      : (art.tags || '').split(',').map((t) => t.trim()).filter(Boolean);

    const matchTag =
      selectedTag === 'Semua' ||
      (selectedTag === 'Disimpan' ? savedIds.includes(art.id) : tagsArray.includes(selectedTag));

    return matchSearch && matchTag;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
          Artikel
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Tentang hal-hal yang menarik perhatian, pertanyaan yang belum terjawab, dan pemikiran yang layak untuk kembali direnungkan.
          Barangkali tidak semua pemikiran membutuhkan jawaban. Beberapa cukup dituliskan, sebagian perlu dipertanyakan, dan beberapa hanya membutuhkan tempat untuk sekadar ada.
        </p>
      </div>

      {/* Search and Tag Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          <input
            type="text"
            placeholder="Cari artikel berdasarkan judul atau topik pembahasan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-700"
          />
        </div>

        {allTags.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${selectedTag === tag
                  ? 'bg-orange-700 text-white'
                  : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Article List */}
      {loading ? (
        <div className="py-20 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Memuat artikel publik...
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-8">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Belum ada artikel yang cocok dengan pencarian kamu.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredArticles.map((art) => {
            const articleUrl = `/artikel/${art.shortId || art.id}`;
            const tagsArray = Array.isArray(art.tags)
              ? art.tags
              : (art.tags || '').split(',').map((t) => t.trim()).filter(Boolean);

            return (
              <article
                key={art.id}
                className="group p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-orange-700 dark:hover:border-orange-400 transition-colors"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {art.coverImage && (
                    <Link
                      to={articleUrl}
                      className="w-full sm:w-48 aspect-video sm:aspect-[4/3] rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0"
                    >
                      <img
                        src={art.coverImage}
                        alt={art.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                  )}

                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock size={12} aria-hidden="true" />
                        <span>{art.readTime || '3 menit'}</span>
                      </span>
                      <span aria-hidden="true">/</span>
                      <span className="text-orange-700 dark:text-orange-400 font-sans font-medium">
                        {tagsArray[0] || 'Teknologi'}
                      </span>
                      {savedIds.includes(art.id) && (
                        <span className="inline-flex items-center gap-1 ml-auto px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900 font-sans">
                          <Bookmark size={11} className="fill-current" aria-hidden="true" />
                          <span>Disimpan</span>
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                      <Link
                        to={articleUrl}
                        className="hover:text-orange-700 dark:hover:text-orange-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
                      >
                        {art.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {art.summary}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {tagsArray.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={articleUrl}
                        className="text-xs font-semibold text-orange-700 dark:text-orange-400 hover:underline py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
                      >
                        Baca Selengkapnya
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
