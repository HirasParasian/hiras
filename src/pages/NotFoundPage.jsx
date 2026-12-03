import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
      {/* Confused Koala holding an upside-down notebook */}
      <div className="flex justify-center">
        <svg
          width="140"
          height="136"
          viewBox="0 0 140 136"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="koala-svg"
        >
          <ellipse cx="70" cy="124" rx="38" ry="5.5" className="fill-zinc-200/80 dark:fill-zinc-800/80" />

          {/* Floating ? */}
          <text
            x="104"
            y="30"
            fontSize="18"
            fontWeight="800"
            className="fill-orange-700 dark:fill-orange-400 font-mono"
          >
            ?
          </text>

          {/* Ears */}
          <circle cx="34" cy="52" r="19" className="fill-zinc-400 dark:fill-zinc-600" />
          <circle cx="35" cy="53" r="10" className="fill-orange-100 dark:fill-zinc-500" />
          <circle cx="106" cy="56" r="19" className="fill-zinc-400 dark:fill-zinc-600" />
          <circle cx="105" cy="57" r="10" className="fill-orange-100 dark:fill-zinc-500" />

          {/* Body */}
          <ellipse cx="70" cy="102" rx="27" ry="21" className="fill-zinc-400 dark:fill-zinc-600" />
          <ellipse cx="70" cy="104" rx="16" ry="14" className="fill-zinc-100 dark:fill-zinc-700" />

          {/* Slightly tilted Head */}
          <g transform="rotate(-5 70 64)">
            <ellipse cx="70" cy="64" rx="33" ry="28" className="fill-zinc-300 dark:fill-zinc-500" />
            {/* Eyes (one raised/curious) */}
            <circle cx="53" cy="60" r="4" className="fill-zinc-900 dark:fill-zinc-950" />
            <circle cx="51.8" cy="58.8" r="1.3" className="fill-white" />
            <circle cx="87" cy="62" r="3.4" className="fill-zinc-900 dark:fill-zinc-950" />
            <circle cx="85.8" cy="60.8" r="1.1" className="fill-white" />
            {/* Nose */}
            <ellipse cx="70" cy="68" rx="7" ry="9.5" className="fill-zinc-800 dark:fill-zinc-900" />
            {/* Puzzled mouth */}
            <path
              d="M65 82 Q70 79 75 82"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="text-zinc-800 dark:text-zinc-900"
            />
          </g>

          {/* Upside-down / tilted Terracotta Notebook */}
          <g transform="rotate(14 70 108)">
            <rect x="49" y="95" width="42" height="26" rx="4" className="fill-orange-700 dark:fill-orange-600" />
            <rect x="53" y="95" width="4" height="26" className="fill-orange-900/40 dark:fill-orange-950/50" />
            <line x1="63" y1="104" x2="83" y2="104" stroke="#ffedd5" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
            <line x1="63" y1="111" x2="77" y2="111" stroke="#ffedd5" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      </div>

      <div className="space-y-2">
        <span className="text-4xl sm:text-5xl font-mono font-extrabold text-orange-700 dark:text-orange-400">
          404
        </span>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Koala juga bingung mencari halaman ini. Mungkin tautannya sudah dipindahkan atau salah ketik.
        </p>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-orange-700 text-white text-sm font-medium hover:bg-orange-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <Home size={15} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link
          to="/artikel"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <Search size={15} aria-hidden="true" />
          <span>Lihat Artikel</span>
        </Link>
      </div>
    </div>
  );
}
