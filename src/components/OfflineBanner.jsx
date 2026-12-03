import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="w-full bg-amber-50 dark:bg-amber-950/80 border-b border-amber-200 dark:border-amber-900 px-4 py-2 text-xs text-amber-900 dark:text-amber-200"
    >
      <div className="max-w-5xl mx-auto flex items-center justify-center gap-2 text-center">
        <WifiOff size={13} className="shrink-0" aria-hidden="true" />
        <span>
          Kamu sedang offline. Halaman dibaca dari cache lokal; fitur Suka, Simpan, dan Buku Tamu butuh koneksi internet.
        </span>
      </div>
    </div>
  );
}
