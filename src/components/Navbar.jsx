import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Home, BookOpen, PenTool, User, ShieldCheck, Code2 } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAdmin } = useAuth();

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
        <div className="max-w-5xl mx-auto pointer-events-auto flex items-center justify-between gap-4 px-4 py-2 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          {/* Brand Logo & Name */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold tracking-tight hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-full pl-1 pr-2 py-1"
          >
            <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden p-1">
              <img
                src="/icon-h-transparent.png"
                alt="Hiras Logo"
                className="w-full h-full object-contain dark:invert"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-none text-slate-900 dark:text-slate-100">
                Hiras Parasian
              </span>
              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 leading-none mt-1">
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
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`
                  }
                >
                  {Icon && <Icon size={14} aria-hidden="true" />}
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Actions: Theme Toggle & Admin Badge */}
          <div className="flex items-center gap-2 pr-0.5">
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
      <div className="md:hidden sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between transition-colors">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden p-1">
            <img
              src="/icon-h-transparent.png"
              alt="Hiras Logo"
              className="w-full h-full object-contain dark:invert"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
              Hiras Parasian
            </span>
            <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 leading-tight">
              software engineer
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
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
        className="md:hidden fixed bottom-3 inset-x-3 max-w-md mx-auto z-50 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-md px-2 py-1 flex items-center justify-around"
      >
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 min-h-[48px] py-1 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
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
    </>
  );
}
