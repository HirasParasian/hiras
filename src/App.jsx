import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AnalyticsTracker from './components/AnalyticsTracker';
import MarginKoalaTrees from './components/MarginKoalaTrees';
import OfflineBanner from './components/OfflineBanner';
import { Loader2 } from 'lucide-react';

// Lazy-loaded Pages for optimal performance
const HomePage = lazy(() => import('./pages/HomePage'));
const BooksPage = lazy(() => import('./pages/BooksPage'));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage'));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'));
const BioLinksPage = lazy(() => import('./pages/BioLinksPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const UserProfilePage = lazy(() => import('./pages/UserProfilePage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const FancamPage = lazy(() => import('./pages/FancamPage'));
const KoalaMidiPage = lazy(() => import('./pages/KoalaMidiPage'));
const ConcertDetailPage = lazy(() => import('./pages/ConcertDetailPage'));
const ConcertArtistDetailPage = lazy(() => import('./pages/ConcertArtistDetailPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-2 text-zinc-600 dark:text-zinc-400">
      <Loader2 size={24} className="animate-spin text-orange-700 dark:text-orange-400" aria-hidden="true" />
      <span className="text-xs">Memuat halaman...</span>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
          <AnalyticsTracker />
          <div className="flex flex-col min-h-screen bg-[#f9f8f6] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
            <OfflineBanner />
            <Navbar />
            <main className="flex-1 pb-20 md:pb-0">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/list-book" element={<BooksPage />} />
                  <Route path="/artikel" element={<ArticlesPage />} />
                  <Route path="/artikel/:id" element={<ArticleDetailPage />} />
                  <Route path="/me" element={<BioLinksPage />} />
                  <Route path="/profil" element={<UserProfilePage />} />
                  <Route path="/proyek" element={<ProjectsPage />} />
                  <Route path="/proyek/:id" element={<ProjectDetailPage />} />
                  <Route path="/fancam-list" element={<FancamPage />} />
                  <Route path="/koala-midi" element={<KoalaMidiPage />} />
                  <Route path="/fancam-concert/:id" element={<ConcertDetailPage />} />
                  <Route path="/fancam-concert/:id/:artistSlug/:randomCode" element={<ConcertArtistDetailPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <MarginKoalaTrees />
          </div>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
