import React, { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Home, BookOpen, PenTool, User, ShieldCheck, Code2, Search, Bookmark } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import QuickSearchModal from './QuickSearchModal';
import { useAuth } from '../context/AuthContext';
import { fetchUserInteractions } from '../services/firebase';

export default function Navbar() {
  const { currentUser, isAdmin } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    if (!currentUser?.uid) {
      setSavedCount(0);
      return;
    }

    const loadCount = () => {
      fetchUserInteractions(currentUser.uid).then((data) => {
        const art = Array.isArray(data.savedArticles) ? data.savedArticles.length : 0;
        const prj = Array.isArray(data.savedProjects) ? data.savedProjects.length : 0;
        setSavedCount(art + prj);
      });
    };

    loadCount();
    window.addEventListener('hiras-interactions-updated', loadCount);
    return () => window.removeEventListener('hiras-interactions-updated', loadCount);
  }, [currentUser?.uid]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (!isTyping && e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { label: 'Beranda', shortLabel: 'Beranda', to: '/', icon: Home },
    { label: 'Artikel', shortLabel: 'Artikel', to: '/artikel', icon: PenTool },
    { label: 'Proyek', shortLabel: 'Proyek', to: '/proyek', icon: Code2 },
    { label: 'Daftar Buku', shortLabel: 'Buku', to: '/list-book', icon: BookOpen },
    { label: 'Tentang & Kontak', shortLabel: 'Profil', to: '/me', icon: User },
  ];

  return (
    <>
      {/* 1. DESKTOP / TABLET: FLOATING PILL NAVBAR */}
      <header className="hidden md:block sticky top-4 z-40 w-full px-4 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto pointer-events-auto flex items-center justify-between gap-4 px-4 py-2 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-800 shadow-[0_2px_8px_rgba(24,24,27,0.06)] transition-colors">
          {/* Brand Logo & Name */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold tracking-tight hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded-full pl-1 pr-2 py-1"
          >
            <div className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center overflow-hidden p-1">
              <img
                src="/icon-h-transparent.png"
                alt="Hiras Logo"
                className="w-full h-full object-contain dark:invert"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-none text-zinc-900 dark:text-zinc-100">
                Hiras Parasian
              </span>
              <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 leading-none mt-1">
                software engineer
              </span>
            </div>
          </Link>

          {/* Desktop Center Menu Links */}
          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
                      isActive
                        ? 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                    }`
                  }
                >
                  {Icon && <Icon size={14} aria-hidden="true" />}
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Actions: Quick Search, Admin Badge & Theme Toggle */}
          <div className="flex items-center gap-2 pr-0.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari cepat (Ctrl+K)"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
              title="Pencarian cepat (Ctrl+K atau /)"
            >
              <Search size={13} aria-hidden="true" />
              <span className="hidden lg:inline">Cari</span>
              <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400">
                Ctrl K
              </kbd>
            </button>
            {currentUser && (
              <Link
                to="/profil"
                title="Profil & Simpanan Saya"
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-xs font-medium border border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
              >
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'Profil'}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-orange-700 text-white text-[10px] font-bold flex items-center justify-center">
                    {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <Bookmark size={12} className="fill-current" aria-hidden="true" />
                <span className="font-mono tabular-nums">{savedCount}</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                title="Panel Admin"
              >
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
            <ThemeToggle className="rounded-full" />
          </div>
        </div>
      </header>

      {/* 2. MOBILE TOP HEADER */}
      <div className="md:hidden sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800 px-4 py-2.5 flex items-center justify-between transition-colors">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden p-1">
            <img
              src="/icon-h-transparent.png"
              alt="Hiras Logo"
              className="w-full h-full object-contain dark:invert"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
              Hiras Parasian
            </span>
            <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 leading-tight">
              software engineer
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari cepat"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Search size={18} aria-hidden="true" />
          </button>
          {currentUser && (
            <Link
              to="/profil"
              aria-label="Profil & Simpanan Saya"
              className="flex items-center gap-1 px-2.5 min-h-[44px] rounded-lg text-xs font-medium bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-900"
            >
              <Bookmark size={14} className="fill-current" aria-hidden="true" />
              <span className="font-mono tabular-nums">{savedCount}</span>
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1 px-2.5 min-h-[44px] rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              title="Panel Admin"
            >
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* 3. MOBILE FLOATING PILL BOTTOM TAB BAR */}
      <nav
        aria-label="Navigasi mobile"
        className="md:hidden fixed bottom-3 inset-x-3 max-w-md mx-auto z-50 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-800 shadow-[0_2px_8px_rgba(24,24,27,0.06)] px-2 py-1 flex items-center justify-around"
      >
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 min-h-[48px] py-1 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
                  isActive
                    ? 'text-orange-700 dark:text-orange-400 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} aria-hidden="true" className={isActive ? 'stroke-[2.25]' : ''} />
                  <span className="text-[11px] font-medium tracking-tight mt-1 leading-none">
                    {item.shortLabel || item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <QuickSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
