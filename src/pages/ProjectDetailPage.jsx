import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Globe, Share2, Check, Code2, Loader2, ChevronRight } from 'lucide-react';
import { Github } from '../components/Icons';
import { fetchProjectById, fetchProjects } from '../services/firebase';
import { usePageSEO } from '../hooks/usePageSEO';
import InteractionBar from '../components/InteractionBar';

const STATUS_LABELS = {
  selesai: 'Selesai',
  ongoing: 'Ongoing',
};

const STATUS_COLORS = {
  selesai: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  ongoing: 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-300',
};

const CATEGORY_LABELS = {
  mandiri: 'Proyek Mandiri',
  kerja: 'Kerjaan Utama',
};

function hasRichContent(html) {
  if (!html) return false;
  const text = html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  return text.length > 0;
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setReadProgress(pct);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  usePageSEO({
    title: project?.title ? `${project.title} — Proyek` : 'Detail Proyek',
    description: project?.description || 'Detail proyek dan catatan teknis oleh Hiras Parasian.',
    image: project?.image || 'https://www.hiras.my.id/icon-512.png',
    url: `https://www.hiras.my.id/proyek/${id}`,
  });

  useEffect(() => {
    const loadProject = async () => {
      setLoading(true);
      try {
        const [data, allProjects] = await Promise.all([
          fetchProjectById(id),
          fetchProjects(),
        ]);
        setProject(data || null);
        if (data && Array.isArray(allProjects) && allProjects.length > 1) {
          const idx = allProjects.findIndex((p) => p.id === data.id);
          const candidate = idx >= 0 ? allProjects[(idx + 1) % allProjects.length] : allProjects.find((p) => p.id !== data.id);
          setNextProject(candidate && candidate.id !== data.id ? candidate : null);
        } else {
          setNextProject(null);
        }
      } catch (err) {
        console.warn('Error fetching project:', err);
        setProject(null);
        setNextProject(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProject();
    }
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 flex flex-col items-center justify-center gap-3 text-zinc-600 dark:text-zinc-400">
        <Loader2 size={24} className="animate-spin text-orange-700 dark:text-orange-400" aria-hidden="true" />
        <span className="text-sm">Memuat detail proyek...</span>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto">
          <Code2 size={24} className="text-zinc-600 dark:text-zinc-400" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Proyek Tidak Ditemukan
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Tautan proyek dengan ID <span className="font-mono text-orange-700 dark:text-orange-400">/{id}</span> tidak ditemukan atau telah dihapus.
        </p>
        <Link
          to="/proyek"
          className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-orange-700 text-white text-sm font-medium hover:bg-orange-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Daftar Proyek</span>
        </Link>
      </div>
    );
  }

  const techList = project.tech
    ? project.tech.split(',').map((t) => t.trim()).filter(Boolean)
    : [];
  const showNotes = hasRichContent(project.content);

  return (
    <>
      {/* Subtle 2px Terracotta Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-orange-700 dark:bg-orange-400 transition-[width] duration-75"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-8">
        {/* Breadcrumb & Share */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/proyek"
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Semua Proyek</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-orange-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            title="Salin tautan proyek"
          >
            {copied ? <Check size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> : <Share2 size={13} aria-hidden="true" />}
            <span>{copied ? 'Tautan Disalin!' : 'Bagikan'}</span>
          </button>
        </div>

        {/* Project Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {project.featured && (
              <span className="px-2.5 py-0.5 rounded font-semibold bg-orange-700 text-white">
                Proyek Unggulan
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded font-semibold ${STATUS_COLORS[project.status] || 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'}`}
            >
              {STATUS_LABELS[project.status] || project.status || 'Selesai'}
            </span>
            <span className="px-2.5 py-0.5 rounded font-medium bg-orange-50 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border border-orange-200/70 dark:border-orange-900">
              {CATEGORY_LABELS[project.category === 'kerja' ? 'kerja' : 'mandiri']}
            </span>
            {project.year && (
              <span className="font-mono text-zinc-600 dark:text-zinc-400">
                {project.year}
              </span>
            )}
            {project.role && (
              <>
                <span className="text-zinc-400" aria-hidden="true">/</span>
                <span className="font-mono text-orange-700 dark:text-orange-400">
                  {project.role}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 leading-tight tracking-tight">
            {project.title}
          </h1>

          {project.description && (
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[70ch]">
              {project.description}
            </p>
          )}

          {techList.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {techList.map((tech) => (
                <span
                  key={tech}
                  className="text-xs px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {(project.liveUrl || project.githubUrl) && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg text-sm font-medium bg-orange-700 hover:bg-orange-800 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                >
                  <Globe size={15} aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>Lihat Kode di GitHub</span>
                </a>
              )}
            </div>
          )}
        </header>

        {/* Cover Image */}
        {project.image && (
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Technical Notes / Case Study OR Structured Metadata Ledger */}
        {showNotes ? (
          <section className="space-y-4 pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Catatan Teknis &amp; Implementasi
            </h2>
            <div
              className="ProseMirror max-w-[72ch] text-zinc-800 dark:text-zinc-200 text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: project.content }}
            />
          </section>
        ) : (
          <section className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
              <div className="p-4 space-y-1">
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Kategori</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {CATEGORY_LABELS[project.category === 'kerja' ? 'kerja' : 'mandiri']}
                </p>
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Status</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {STATUS_LABELS[project.status] || project.status || 'Selesai'}
                </p>
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Tahun</p>
                <p className="text-sm font-semibold font-mono text-zinc-900 dark:text-zinc-100">
                  {project.year || '-'}
                </p>
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Peran</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {project.role || 'Developer'}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Google-auth Like & Save Bar */}
        <InteractionBar type="project" contentId={project.id} />

        {/* Next / Other Project Navigation */}
        {nextProject && (
          <Link
            to={`/proyek/${nextProject.slug || nextProject.id}`}
            className="group flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-orange-700/40 dark:hover:border-orange-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            <div className="space-y-1 min-w-0">
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                Proyek Lainnya · {CATEGORY_LABELS[nextProject.category === 'kerja' ? 'kerja' : 'mandiri']}
              </span>
              <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-1 transition-all duration-200 truncate">
                {nextProject.title}
              </h3>
            </div>
            <ChevronRight
              size={18}
              aria-hidden="true"
              className="text-zinc-400 group-hover:text-orange-700 dark:group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all shrink-0"
            />
          </Link>
        )}
      </article>
    </>
  );
}
