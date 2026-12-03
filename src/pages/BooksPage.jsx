import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Star,
  MapPin,
  Globe,
  ExternalLink,
  X,
  Building,
  FileSpreadsheet,
  Download,
} from 'lucide-react';
import { fetchBooks } from '../services/firebase';
import { defaultBooks } from '../data/defaultData';
import { useAuth } from '../context/AuthContext';
import ExcelImportModal from '../components/ExcelImportModal';
import { downloadBookTemplate } from '../services/excelService';
import { usePageSEO } from '../hooks/usePageSEO';

export default function BooksPage() {
  usePageSEO({
    title: 'Daftar Buku Bacaan',
    description: 'Koleksi buku cetak fisik di rak & kotak dan buku online/e-book yang pernah dan sedang ditelaah oleh Hiras Parasian.',
    url: 'https://www.hiras.my.id/list-book',
  });

  const { isAdmin } = useAuth();
  const [books, setBooks] = useState(defaultBooks);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [formatFilter, setFormatFilter] = useState('Semua');
  const [selectedBook, setSelectedBook] = useState(null);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

  const loadBooks = async () => {
    try {
      const cloudBooks = await fetchBooks();
      if (cloudBooks && cloudBooks.length > 0) {
        setBooks(cloudBooks);
      }
    } catch (err) {
      console.warn('Using default books fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const statuses = ['Semua', 'Sedang Dibaca', 'Selesai Dibaca', 'Wishlist'];

  const filteredBooks = books
    .filter((book) => {
      const matchSearch =
        book.title.toLowerCase().includes(search.toLowerCase()) ||
        book.author.toLowerCase().includes(search.toLowerCase()) ||
        (book.genre && book.genre.toLowerCase().includes(search.toLowerCase()));

      const matchStatus = statusFilter === 'Semua' || book.status === statusFilter;
      const matchFormat =
        formatFilter === 'Semua' ||
        (formatFilter === 'fisik' && book.format === 'fisik') ||
        (formatFilter === 'online' && book.format === 'online');

      return matchSearch && matchStatus && matchFormat;
    })
    .sort((a, b) => {
      // Buku fisik tampil lebih dulu dari buku online
      if (a.format === 'fisik' && b.format !== 'fisik') return -1;
      if (a.format !== 'fisik' && b.format === 'fisik') return 1;
      return 0;
    });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            Daftar Buku Saya
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
            Koleksi buku fisik yang tersimpan di rak dan kotak saya, serta buku online/e-book yang pernah dan sedang saya telaah beserta catatan intisarinya.
          </p>
        </div>

        {/* Tombol hanya tampil untuk admin yang sudah login */}
        {isAdmin && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={downloadBookTemplate}
              className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              title="Download Template Excel (.xlsx)"
            >
              <Download size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Download Template Excel</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExcelModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <FileSpreadsheet size={14} aria-hidden="true" />
              <span>Bulk Upload Excel</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          <input
            type="text"
            placeholder="Cari judul buku, penulis, atau genre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#f9f8f6] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-700"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
                statusFilter === status
                  ? 'bg-orange-700 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {status}
            </button>
          ))}

          {/* Format Toggle */}
          <div className="w-[1px] h-5 bg-zinc-200 dark:bg-zinc-800 mx-1"></div>
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value)}
            aria-label="Filter format buku"
            className="px-2.5 min-h-[44px] sm:min-h-0 sm:py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-700"
          >
            <option value="Semua">Semua Format</option>
            <option value="fisik">Buku Fisik</option>
            <option value="online">Buku Online</option>
          </select>
        </div>
      </div>

      {/* Physical vs Online Ratio Bar */}
      {!loading && books.length > 0 && (() => {
        const physicalCount = books.filter((b) => b.format === 'fisik').length;
        const onlineCount = books.length - physicalCount;
        const physicalPct = Math.round((physicalCount / books.length) * 100);
        return (
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-orange-700 dark:bg-orange-400" aria-hidden="true" />
                Buku Fisik: <span className="font-mono tabular-nums font-semibold">{physicalCount}</span>
                <span className="text-zinc-500 dark:text-zinc-400 font-mono">({physicalPct}%)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-zinc-400 dark:bg-zinc-600" aria-hidden="true" />
                Buku Online: <span className="font-mono tabular-nums font-semibold">{onlineCount}</span>
                <span className="text-zinc-500 dark:text-zinc-400 font-mono">({100 - physicalPct}%)</span>
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-orange-700 dark:bg-orange-400 rounded-full transition-all duration-300"
                style={{ width: `${physicalPct}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Book Grid */}
      {loading ? (
        <div className="py-20 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Memuat daftar buku dari koleksi...
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="py-20 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-8">
          <BookOpen size={32} className="mx-auto text-zinc-500 mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Tidak ada buku yang sesuai dengan pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('Semua');
              setFormatFilter('Semua');
            }}
            className="mt-3 text-xs text-orange-700 dark:text-orange-400 underline cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              onClick={() => setSelectedBook(book)}
              className="group flex flex-col p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-orange-700 dark:hover:border-orange-400 transition-colors cursor-pointer"
            >
              {/* Cover Aspect Ratio 3:4 */}
              <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 mb-3 relative">
                <img
                  src={book.cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'}
                  alt={book.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />

                {/* Status Badge */}
                <span
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-medium ${
                    book.status === 'Selesai Dibaca'
                      ? 'bg-emerald-950/90 text-emerald-200'
                      : book.status === 'Sedang Dibaca'
                      ? 'bg-orange-950/90 text-orange-200'
                      : 'bg-zinc-950/90 text-zinc-200'
                  }`}
                >
                  {book.status}
                </span>

                {/* Format Pill (Fisik / Online) */}
                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-zinc-950/85 text-zinc-100 flex items-center gap-1">
                  {book.format === 'fisik' ? (
                    <>
                      <MapPin size={10} className="text-emerald-400" aria-hidden="true" />
                      <span>Fisik</span>
                    </>
                  ) : (
                    <>
                      <Globe size={10} className="text-orange-400" aria-hidden="true" />
                      <span>Online</span>
                    </>
                  )}
                </span>
              </div>

              {/* Title & Author */}
              <span className="text-[11px] font-mono text-orange-700 dark:text-orange-400 font-medium mb-1 line-clamp-1">
                {book.genre || 'Umum'}
              </span>
              <h3 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors">
                {book.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
                {book.author}
              </p>

              {/* Rating row */}
              <div className="flex items-center gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={11}
                    className={
                      s <= (book.rating || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-300 dark:text-zinc-700'
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Detail Modal */}
      {selectedBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail buku ${selectedBook.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-[0_12px_32px_rgba(24,24,27,0.18)] overflow-hidden p-6 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              aria-label="Tutup detail buku"
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-1.5 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-28 sm:w-36 aspect-[3/4] rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700">
                <img
                  src={selectedBook.cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'}
                  alt={selectedBook.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-medium text-orange-700 dark:text-orange-400">
                    {selectedBook.genre}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-orange-50 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900">
                    {selectedBook.status}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-snug pr-6">
                  {selectedBook.title}
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Penulis: {selectedBook.author}</p>

                <div className="flex items-center gap-1 py-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={
                        s <= (selectedBook.rating || 5)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-zinc-300 dark:text-zinc-700'
                      }
                    />
                  ))}
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 ml-1.5 font-mono">
                    ({selectedBook.rating || 5}/5)
                  </span>
                </div>

                {/* Details format */}
                <div className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-500 dark:text-zinc-400">Format:</span>
                    <span className="font-medium capitalize">{selectedBook.format || 'Buku Fisik'}</span>
                  </div>

                  {selectedBook.format === 'fisik' ? (
                    <>
                      {selectedBook.publisher && (
                        <div className="flex items-center gap-1.5">
                          <Building size={12} className="text-zinc-500" aria-hidden="true" />
                          <span className="text-zinc-500 dark:text-zinc-400">Penerbit:</span>
                          <span>{selectedBook.publisher}</span>
                        </div>
                      )}
                      {selectedBook.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
                          <span className="text-zinc-500 dark:text-zinc-400">Lokasi:</span>
                          <span className="font-medium text-orange-700 dark:text-orange-400">
                            {selectedBook.location}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    selectedBook.onlineUrl && (
                      <div className="pt-1">
                        <a
                          href={selectedBook.onlineUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 text-xs font-medium hover:underline"
                        >
                          <Globe size={13} aria-hidden="true" />
                          <span>Buka Tautan Buku Online</span>
                          <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Notes Section */}
            {selectedBook.notes && (
              <div className="mt-5 p-3.5 rounded-xl bg-[#f9f8f6] dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                <span className="font-semibold block mb-1 text-zinc-900 dark:text-zinc-100">
                  Catatan Pribadi &amp; Pelajaran Utama:
                </span>
                <p className="italic">"{selectedBook.notes}"</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Excel Bulk Upload Modal */}
      <ExcelImportModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        onImportSuccess={async () => {
          await loadBooks();
        }}
      />
    </div>
  );
}
