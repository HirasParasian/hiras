import React, { useEffect, useState } from 'react';
import { Heart, Bookmark, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  fetchContentLikesCount,
  fetchUserInteractions,
  toggleUserInteraction,
} from '../services/firebase';

export default function InteractionBar({ type, contentId }) {
  const { currentUser, loginGoogle, logout } = useAuth();
  const { showToast } = useToast();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [busyAction, setBusyAction] = useState(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!contentId) return;
    let mounted = true;

    fetchContentLikesCount(type, contentId).then((count) => {
      if (mounted) setLikesCount(count);
    });

    if (currentUser?.uid) {
      fetchUserInteractions(currentUser.uid).then((data) => {
        if (!mounted) return;
        const likeList = type === 'article' ? data.likedArticles : data.likedProjects;
        const saveList = type === 'article' ? data.savedArticles : data.savedProjects;
        setLiked(Array.isArray(likeList) && likeList.includes(contentId));
        setSaved(Array.isArray(saveList) && saveList.includes(contentId));
      });
    } else {
      setLiked(false);
      setSaved(false);
    }

    return () => {
      mounted = false;
    };
  }, [type, contentId, currentUser?.uid]);

  const handleAction = async (action) => {
    if (!contentId || busyAction) return;
    setFeedback('');
    setBusyAction(action);

    try {
      let uid = currentUser?.uid;
      let currentlyActive = action === 'like' ? liked : saved;

      if (!uid) {
        const result = await loginGoogle();
        uid = result?.user?.uid;
        if (!uid) {
          setBusyAction(null);
          return;
        }
        const fresh = await fetchUserInteractions(uid);
        const likeList = type === 'article' ? fresh.likedArticles : fresh.likedProjects;
        const saveList = type === 'article' ? fresh.savedArticles : fresh.savedProjects;
        currentlyActive =
          action === 'like'
            ? Array.isArray(likeList) && likeList.includes(contentId)
            : Array.isArray(saveList) && saveList.includes(contentId);
      }

      const res = await toggleUserInteraction({
        uid,
        type,
        contentId,
        action,
        currentlyActive,
      });

      if (action === 'like') {
        setLiked(res.active);
        if (typeof res.likesCount === 'number') {
          setLikesCount(res.likesCount);
        } else {
          setLikesCount((prev) => Math.max(0, prev + (res.active ? 1 : -1)));
        }
        showToast(res.active ? 'Ditambahkan ke daftar suka.' : 'Batal menyukai.', 'like');
      } else {
        setSaved(res.active);
        window.dispatchEvent(new CustomEvent('hiras-interactions-updated'));
        showToast(res.active ? 'Tersimpan di akun Google kamu.' : 'Dihapus dari simpanan.', 'save');
      }
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        setFeedback('Login Google dibatalkan.');
      } else if (err?.code === 'permission-denied') {
        setFeedback('Izin Firestore belum dibuka untuk akun pengunjung.');
        showToast('Izin Firestore belum dibuka.', 'error');
      } else {
        setFeedback('Gagal menyimpan ke Firebase. Coba lagi nanti.');
        showToast('Gagal menyimpan ke Firebase.', 'error');
      }
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleAction('like')}
            disabled={busyAction !== null}
            className={`inline-flex items-center gap-2 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
              liked
                ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                : 'bg-[#f9f8f6] dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-rose-300 dark:hover:border-rose-800'
            }`}
          >
            <Heart size={14} className={liked ? 'fill-current' : ''} aria-hidden="true" />
            <span>{liked ? 'Disukai' : 'Suka'}</span>
            <span className="font-mono tabular-nums text-[11px] opacity-80">{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={() => handleAction('save')}
            disabled={busyAction !== null}
            className={`inline-flex items-center gap-2 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
              saved
                ? 'bg-orange-50 dark:bg-orange-950/60 border-orange-300 dark:border-orange-800 text-orange-800 dark:text-orange-300'
                : 'bg-[#f9f8f6] dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-300 dark:hover:border-orange-800'
            }`}
          >
            <Bookmark size={14} className={saved ? 'fill-current' : ''} aria-hidden="true" />
            <span>{saved ? 'Disimpan' : 'Simpan'}</span>
          </button>
        </div>

        {currentUser ? (
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="truncate max-w-[160px]">
              {currentUser.displayName || currentUser.email}
            </span>
            <button
              type="button"
              onClick={logout}
              title="Keluar akun Google"
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <LogOut size={11} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Klik Suka atau Simpan untuk masuk dengan Google
          </p>
        )}
      </div>

      {feedback && (
        <p className="text-xs text-rose-700 dark:text-rose-400">{feedback}</p>
      )}
    </div>
  );
}
