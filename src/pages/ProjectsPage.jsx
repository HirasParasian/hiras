import React, { useState, useEffect } from 'react';
import { Code2, Globe, Loader2 } from 'lucide-react';
import { Github } from '../components/Icons';
import { fetchProjects } from '../services/firebase';
import { usePageSEO } from '../hooks/usePageSEO';

const STATUS_LABELS = {
  selesai: 'Selesai',
  ongoing: 'Ongoing',
};

const STATUS_COLORS = {
  selesai: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  ongoing: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300',
};

function TechTag({ label }) {
  return (
    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
      {label}
    </span>
  );
}

function ProjectCard({ project }) {
  const techList = project.tech
    ? project.tech.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div
      className={`group flex flex-col rounded-xl border bg-white dark:bg-slate-900 overflow-hidden transition-colors ${
        project.featured
          ? 'border-blue-500 dark:border-blue-600'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Cover Image (16:9) */}
      <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Code2 size={36} className="text-slate-400 dark:text-slate-600" aria-hidden="true" />
          </div>
        )}

        {/* Featured Badge */}
        {project.featured && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-600 text-white">
            Unggulan
          </span>
        )}

        {/* Status Badge */}
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-semibold ${STATUS_COLORS[project.status] || 'bg-slate-100 text-slate-800'}`}
        >
          {STATUS_LABELS[project.status] || project.status}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Tech Tags */}
        {techList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techList.slice(0, 4).map((tech) => (
              <TechTag key={tech} label={tech} />
            ))}
            {techList.length > 4 && (
              <span className="px-2 py-0.5 rounded text-[11px] text-slate-600 dark:text-slate-400">
                +{techList.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Title & Description */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">
              {project.title}
            </h3>
            {project.year && (
              <span className="text-xs text-slate-600 dark:text-slate-400 shrink-0 font-mono">
                {project.year}
              </span>
            )}
          </div>
          {project.description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
              {project.description}
            </p>
          )}
        </div>

        {/* Links */}
        {(project.liveUrl || project.githubUrl) && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Globe size={13} aria-hidden="true" />
                Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Github size={13} aria-hidden="true" />
                GitHub
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  usePageSEO({
    title: 'Portofolio Proyek',
    description: 'Kumpulan karya proyek rekayasa perangkat lunak, sistem web modern, dan open source yang dibangun oleh Hiras Parasian.',
    url: 'https://www.hiras.my.id/proyek',
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('semua');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProjects();
        setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        console.warn('ProjectsPage fetch error:', err);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = filter === 'semua'
    ? projects
    : projects.filter((p) => p.status === filter);

  const filters = [
    { key: 'semua', label: 'Semua', count: projects.length },
    { key: 'selesai', label: 'Selesai', count: projects.filter((p) => p.status === 'selesai').length },
    { key: 'ongoing', label: 'Ongoing', count: projects.filter((p) => p.status === 'ongoing').length },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      {/* Page Header */}
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Proyek &amp; Karya
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Kumpulan proyek yang pernah saya bangun, dari eksplorasi teknis hingga produk yang digunakan nyata.
          Tiap proyek adalah cerita tentang belajar dan bereksperimen.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-8 flex-wrap">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${filter === f.key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-blue-600 hover:text-blue-700 dark:hover:text-blue-400'
              }`}
          >
            <span>{f.label}</span>
            <span
              className={`text-xs font-mono px-1.5 py-0.5 rounded ${filter === f.key
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
            >
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-600 dark:text-slate-400">
          <Loader2 size={28} className="animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span className="text-sm">Memuat proyek...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <Code2 size={28} className="text-slate-600 dark:text-slate-400" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Belum ada proyek</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {filter === 'semua'
                ? 'Proyek akan muncul di sini setelah ditambahkan.'
                : `Belum ada proyek dengan status "${STATUS_LABELS[filter] || filter}".`}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
