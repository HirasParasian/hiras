import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
      <span className="text-5xl font-mono font-extrabold text-orange-700 dark:text-orange-400">404</span>
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Halaman yang kamu tuju mungkin sudah dipindahkan atau URL salah ketik.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-orange-700 text-white text-sm font-medium hover:bg-orange-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <Home size={15} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
