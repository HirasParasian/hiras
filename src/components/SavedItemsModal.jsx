import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Bookmark, PenTool, Code2, LogOut, ChevronRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { defaultArticles } from '../data/defaultData';
import { fetchArticles, fetchProjects, fetchUserInteractions } from '../services/firebase';

export default function SavedItemsModal({ isOpen, onClose }) {
  const { currentUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [savedArticles, setSavedArticles] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);

  useEffect(() => {
    if (!isOpen || !currentUser?.uid) return;
    let mounted = true;
    setLoading(true);

    Promise.all([
      fetchUserInteractions(currentUser.uid),
      fetchArticles(true),
      fetchProjects(),
    ])
      .then(([interactions, cloudArticles, cloudProjects]) => {
        if (!mounted) return;
        const articlePool =
          Array.isArray(cloudArticles) && cloudArticles.length > 0
            ? cloudArticles
            : defaultArticles.filter((a) => a.status === 'terbit');
        const projectPool = Array.isArray(cloudProjects) ? cloudProjects : [];

        const artIds = Array.isArray(interactions.savedArticles) ? interactions.savedArticles : [];
        const prjIds = Array.isArray(interactions.savedProjects) ? interactions.savedProjects : [];

        setSavedArticles(articlePool.filter((a) => artIds.includes(a.id)));
        setSavedProjects(projectPool.filter((p) => prjIds.includes(p.id)));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [isOpen, currentUser?.uid]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentUser) return null;

  const totalSaved = savedArticles.length + savedProjects.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-zinc-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Simpanan Saya"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 shrink-0">
              <Bookmark size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Simpanan Saya
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {currentUser.displayName || currentUser.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <LogOut size={12} aria-hidden="true" />
              <span>Keluar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup simpanan"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Loader2 size={20} className="animate-spin text-orange-700 dark:text-orange-400" aria-hidden="true" />
              <span className="text-xs">Memuat simpanan...</span>
            </div>
          ) : totalSaved === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Belum ada yang disimpan
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
                Klik tombol Simpan di halaman detail artikel atau proyek untuk menandainya di sini.
              </p>
            </div>
          ) : (
            <>
              {savedArticles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 px-1">
                    Artikel Disimpan ({savedArticles.length})
                  </p>
                  <div className="space-y-1.5">
                    {savedArticles.map((art) => (
                      <Link
                        key={art.id}
                        to={`/artikel/${art.shortId || art.id}`}
                        onClick={onClose}
                        className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-orange-700/40 dark:hover:border-orange-400/40 bg-[#f9f8f6] dark:bg-zinc-950/60 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PenTool size={14} className="text-orange-700 dark:text-orange-400 shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-orange-700 dark:group-hover:text-orange-400">
                              {art.title}
                            </p>
                            <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                              {art.readTime || '3 menit'}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-zinc-400 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {savedProjects.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 px-1">
                    Proyek Disimpan ({savedProjects.length})
                  </p>
                  <div className="space-y-1.5">
                    {savedProjects.map((prj) => (
                      <Link
                        key={prj.id}
                        to={`/proyek/${prj.slug || prj.id}`}
                        onClick={onClose}
                        className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-orange-700/40 dark:hover:border-orange-400/40 bg-[#f9f8f6] dark:bg-zinc-950/60 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Code2 size={14} className="text-orange-700 dark:text-orange-400 shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-orange-700 dark:group-hover:text-orange-400">
                              {prj.title}
                            </p>
                            <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                              {prj.category === 'kerja' ? 'Kerjaan Utama' : 'Proyek Mandiri'}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-zinc-400 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
