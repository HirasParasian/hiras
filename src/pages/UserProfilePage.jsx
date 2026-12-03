import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, PenTool, Code2, LogOut, ChevronRight, Loader2, User, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { defaultArticles } from '../data/defaultData';
import { fetchArticles, fetchProjects, fetchUserInteractions, toggleUserInteraction } from '../services/firebase';
import { usePageSEO } from '../hooks/usePageSEO';

export default function UserProfilePage() {
  const { currentUser, loginGoogle, logout } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('saved');
  const [loading, setLoading] = useState(false);
  const [savedArticles, setSavedArticles] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);
  const [likedArticles, setLikedArticles] = useState([]);
  const [likedProjects, setLikedProjects] = useState([]);

  usePageSEO({
    title: currentUser?.displayName ? `Profil — ${currentUser.displayName}` : 'Profil Pengunjung',
    description: 'Daftar artikel dan proyek yang disimpan serta disukai di website Hiras Parasian.',
    url: 'https://www.hiras.my.id/profil',
  });

  useEffect(() => {
    if (!currentUser?.uid) return;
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

        const sArt = Array.isArray(interactions.savedArticles) ? interactions.savedArticles : [];
        const sPrj = Array.isArray(interactions.savedProjects) ? interactions.savedProjects : [];
        const lArt = Array.isArray(interactions.likedArticles) ? interactions.likedArticles : [];
        const lPrj = Array.isArray(interactions.likedProjects) ? interactions.likedProjects : [];

        setSavedArticles(articlePool.filter((a) => sArt.includes(a.id)));
        setSavedProjects(projectPool.filter((p) => sPrj.includes(p.id)));
        setLikedArticles(articlePool.filter((a) => lArt.includes(a.id)));
        setLikedProjects(projectPool.filter((p) => lPrj.includes(p.id)));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [currentUser?.uid]);

  const handleRemoveItem = async (e, type, itemId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser?.uid) return;
    const action = activeTab === 'saved' ? 'save' : 'like';
    try {
      await toggleUserInteraction({
        uid: currentUser.uid,
        type,
        contentId: itemId,
        action,
        currentlyActive: true,
      });

      if (action === 'save') {
        if (type === 'article') setSavedArticles((prev) => prev.filter((a) => a.id !== itemId));
        else setSavedProjects((prev) => prev.filter((p) => p.id !== itemId));
        window.dispatchEvent(new CustomEvent('hiras-interactions-updated'));
        showToast('Dihapus dari simpanan.', 'save');
      } else {
        if (type === 'article') setLikedArticles((prev) => prev.filter((a) => a.id !== itemId));
        else setLikedProjects((prev) => prev.filter((p) => p.id !== itemId));
        showToast('Dihapus dari daftar suka.', 'like');
      }
    } catch {
      showToast('Gagal memperbarui daftar.', 'error');
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-900 flex items-center justify-center mx-auto text-orange-700 dark:text-orange-400">
          <User size={24} aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Profil &amp; Simpanan Saya
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Masuk dengan akun Google untuk melihat semua artikel dan proyek yang pernah kamu simpan atau sukai.
          </p>
        </div>
        <button
          type="button"
          onClick={loginGoogle}
          className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-lg bg-orange-700 hover:bg-orange-800 text-white text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <span>Masuk dengan Google</span>
        </button>
      </div>
    );
  }

  const totalSaved = savedArticles.length + savedProjects.length;
  const totalLiked = likedArticles.length + likedProjects.length;
  const articlesToShow = activeTab === 'saved' ? savedArticles : likedArticles;
  const projectsToShow = activeTab === 'saved' ? savedProjects : likedProjects;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-8">
      {/* Profile Header Card */}
      <div className="p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {currentUser.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt={currentUser.displayName || 'Profil'}
              className="w-14 h-14 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-orange-700 text-white font-bold text-lg flex items-center justify-center shrink-0">
              {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 space-y-0.5">
            <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 truncate">
              {currentUser.displayName || 'Pengguna Google'}
            </h1>
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
        >
          <LogOut size={14} aria-hidden="true" />
          <span>Keluar Akun</span>
        </button>
      </div>

      {/* Tabs: Disimpan & Disukai */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
            activeTab === 'saved'
              ? 'bg-orange-700 text-white border-orange-700'
              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-orange-700'
          }`}
        >
          <Bookmark size={14} aria-hidden="true" />
          <span>Disimpan</span>
          <span
            className={`text-xs font-mono px-1.5 py-0.5 rounded ${
              activeTab === 'saved' ? 'bg-white/20 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {totalSaved}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('liked')}
          className={`flex items-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
            activeTab === 'liked'
              ? 'bg-orange-700 text-white border-orange-700'
              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-orange-700'
          }`}
        >
          <Heart size={14} aria-hidden="true" />
          <span>Disukai</span>
          <span
            className={`text-xs font-mono px-1.5 py-0.5 rounded ${
              activeTab === 'liked' ? 'bg-white/20 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {totalLiked}
          </span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
          <Loader2 size={22} className="animate-spin text-orange-700 dark:text-orange-400" aria-hidden="true" />
          <span className="text-xs">Memuat daftar...</span>
        </div>
      ) : articlesToShow.length === 0 && projectsToShow.length === 0 ? (
        <div className="py-14 px-6 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 space-y-2">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {activeTab === 'saved' ? 'Belum ada item yang disimpan.' : 'Belum ada item yang disukai.'}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Jelajahi artikel atau proyek lalu klik tombol Simpan atau Suka untuk menyimpannya di profilmu.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {articlesToShow.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                Artikel ({articlesToShow.length})
              </h2>
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                {articlesToShow.map((art) => (
                  <div
                    key={art.id}
                    className="group flex items-center justify-between gap-3 p-4 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <Link
                      to={`/artikel/${art.shortId || art.id}`}
                      className="flex items-center gap-3 min-w-0 flex-1"
                    >
                      <PenTool size={15} className="text-orange-700 dark:text-orange-400 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-orange-700 dark:group-hover:text-orange-400">
                          {art.title}
                        </p>
                        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                          {art.readTime || '3 menit'}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleRemoveItem(e, 'article', art.id)}
                        title={activeTab === 'saved' ? 'Hapus dari simpanan' : 'Batal menyukai'}
                        aria-label={activeTab === 'saved' ? 'Hapus dari simpanan' : 'Batal menyukai'}
                        className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                      <Link
                        to={`/artikel/${art.shortId || art.id}`}
                        aria-label={`Buka ${art.title}`}
                        className="p-1 text-zinc-400 group-hover:text-orange-700 dark:group-hover:text-orange-400"
                      >
                        <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {projectsToShow.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                Proyek ({projectsToShow.length})
              </h2>
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
                {projectsToShow.map((prj) => (
                  <div
                    key={prj.id}
                    className="group flex items-center justify-between gap-3 p-4 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <Link
                      to={`/proyek/${prj.slug || prj.id}`}
                      className="flex items-center gap-3 min-w-0 flex-1"
                    >
                      <Code2 size={15} className="text-orange-700 dark:text-orange-400 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-orange-700 dark:group-hover:text-orange-400">
                          {prj.title}
                        </p>
                        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                          {prj.category === 'kerja' ? 'Kerjaan Utama' : 'Proyek Mandiri'}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleRemoveItem(e, 'project', prj.id)}
                        title={activeTab === 'saved' ? 'Hapus dari simpanan' : 'Batal menyukai'}
                        aria-label={activeTab === 'saved' ? 'Hapus dari simpanan' : 'Batal menyukai'}
                        className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                      <Link
                        to={`/proyek/${prj.slug || prj.id}`}
                        aria-label={`Buka ${prj.title}`}
                        className="p-1 text-zinc-400 group-hover:text-orange-700 dark:group-hover:text-orange-400"
                      >
                        <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
