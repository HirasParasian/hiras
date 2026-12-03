import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Code2, Globe, Loader2, ChevronRight } from 'lucide-react';
import { Github } from '../components/Icons';
import { fetchProjects } from '../services/firebase';
import { usePageSEO } from '../hooks/usePageSEO';

function getProjectPath(project) {
  return `/proyek/${project.slug || project.id}`;
}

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

function getProjectCategory(project) {
  return project.category === 'kerja' ? 'kerja' : 'mandiri';
}

function TechTag({ label }) {
  return (
    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
      {label}
    </span>
  );
}

function ProjectCard({ project }) {
  const techList = project.tech
    ? project.tech.split(',').map((t) => t.trim()).filter(Boolean)
    : [];
  const detailPath = getProjectPath(project);

  return (
    <div
      className={`group flex flex-col rounded-xl border bg-white dark:bg-zinc-900 overflow-hidden transition-colors ${
        project.featured
          ? 'border-orange-700 dark:border-orange-400'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      {/* Cover Image (16:9) */}
      <Link to={detailPath} className="relative block w-full aspect-video bg-zinc-100 dark:bg-zinc-800 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-700">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Code2 size={36} className="text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
          </div>
        )}

        {/* Featured Badge */}
        {project.featured && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-700 text-white">
            Unggulan
          </span>
        )}

        {/* Status Badge */}
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-semibold ${STATUS_COLORS[project.status] || 'bg-zinc-100 text-zinc-800'}`}
        >
          {STATUS_LABELS[project.status] || project.status}
        </span>
      </Link>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Tech Tags */}
        {techList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techList.slice(0, 4).map((tech) => (
              <TechTag key={tech} label={tech} />
            ))}
            {techList.length > 4 && (
              <span className="px-2 py-0.5 rounded text-[11px] text-zinc-600 dark:text-zinc-400">
                +{techList.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Title & Description */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
            <span className="text-orange-700 dark:text-orange-400 font-sans font-medium">
              {CATEGORY_LABELS[getProjectCategory(project)]}
            </span>
            {project.year && (
              <span className="text-zinc-600 dark:text-zinc-400 shrink-0">
                {project.year}
              </span>
            )}
          </div>
          <Link
            to={detailPath}
            className="block font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 hover:text-orange-700 dark:hover:text-orange-400 transition-colors leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
          >
            {project.title}
          </Link>
          {project.description && (
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
              {project.description}
            </p>
          )}
        </div>

        {/* Links */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium bg-orange-700 hover:bg-orange-800 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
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
                className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
              >
                <Github size={13} aria-hidden="true" />
                GitHub
              </a>
            )}
          </div>

          <Link
            to={detailPath}
            className="inline-flex items-center gap-1 px-2 min-h-[44px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-orange-700 dark:text-orange-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            <span>Detail</span>
            <ChevronRight size={13} aria-hidden="true" />
          </Link>
        </div>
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

  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const rawCategory = searchParams.get('kategori');
  const categoryFilter = rawCategory === 'mandiri' || rawCategory === 'kerja' ? rawCategory : 'semua';
  const rawStatus = searchParams.get('status');
  const filter = rawStatus === 'selesai' || rawStatus === 'ongoing' ? rawStatus : 'semua';

  const setCategoryFilter = (nextCat) => {
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'semua') next.delete('kategori');
    else next.set('kategori', nextCat);
    setSearchParams(next, { replace: true });
  };

  const setFilter = (nextStatus) => {
    const next = new URLSearchParams(searchParams);
    if (nextStatus === 'semua') next.delete('status');
    else next.set('status', nextStatus);
    setSearchParams(next, { replace: true });
  };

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

  const filtered = projects.filter((p) => {
    const matchCategory = categoryFilter === 'semua' || getProjectCategory(p) === categoryFilter;
    const matchStatus = filter === 'semua' || p.status === filter;
    return matchCategory && matchStatus;
  });

  const categoryTabs = [
    { key: 'semua', label: 'Semua Proyek', count: projects.length },
    { key: 'mandiri', label: 'Proyek Mandiri', count: projects.filter((p) => getProjectCategory(p) === 'mandiri').length },
    { key: 'kerja', label: 'Kerjaan Utama', count: projects.filter((p) => getProjectCategory(p) === 'kerja').length },
  ];

  const filters = [
    { key: 'semua', label: 'Semua Status' },
    { key: 'selesai', label: 'Selesai' },
    { key: 'ongoing', label: 'Ongoing' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      {/* Page Header */}
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
          Proyek &amp; Karya
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Kumpulan proyek mandiri maupun karya dari pekerjaan utama, dari eksplorasi teknis hingga sistem yang digunakan nyata.
        </p>
      </div>

      {/* Category & Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-2 flex-wrap">
          {categoryTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCategoryFilter(tab.key)}
              className={`flex items-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${categoryFilter === tab.key
                  ? 'bg-orange-700 text-white border-orange-700'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-orange-700 hover:text-orange-700 dark:hover:text-orange-400'
                }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs font-mono px-1.5 py-0.5 rounded ${categoryFilter === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${filter === f.key
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                  : 'bg-transparent text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-zinc-600 dark:text-zinc-400">
          <Loader2 size={28} className="animate-spin text-orange-700 dark:text-orange-400" aria-hidden="true" />
          <span className="text-sm">Memuat proyek...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <Code2 size={28} className="text-zinc-600 dark:text-zinc-400" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">Belum ada proyek</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {filter === 'semua'
                ? 'Proyek akan muncul di sini setelah ditambahkan.'
                : `Belum ada proyek dengan status "${STATUS_LABELS[filter] || filter}".`}
            </p>
          </div>
        </div>
      ) : (
        (() => {
          const featuredLead = filter === 'semua' ? filtered.find((p) => p.featured) : null;
          const remaining = featuredLead
            ? filtered.filter((p) => p.id !== featuredLead.id)
            : filtered;

          return (
            <div className="space-y-6">
              {featuredLead && (
                <div className="grid grid-cols-1 md:grid-cols-12 rounded-xl border border-orange-700 dark:border-orange-400 bg-white dark:bg-zinc-900 overflow-hidden">
                  <Link
                    to={getProjectPath(featuredLead)}
                    className="md:col-span-6 relative block aspect-video md:aspect-auto bg-zinc-100 dark:bg-zinc-800 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-700"
                  >
                    {featuredLead.image ? (
                      <img
                        src={featuredLead.image}
                        alt={featuredLead.title}
                        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[200px] flex items-center justify-center">
                        <Code2 size={40} className="text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-xs font-semibold bg-orange-700 text-white">
                      Proyek Unggulan
                    </span>
                  </Link>

                  <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${STATUS_COLORS[featuredLead.status] || 'bg-zinc-100 text-zinc-800'}`}>
                            {STATUS_LABELS[featuredLead.status] || featuredLead.status}
                          </span>
                          <span className="text-xs font-medium text-orange-700 dark:text-orange-400">
                            {CATEGORY_LABELS[getProjectCategory(featuredLead)]}
                          </span>
                        </div>
                        {featuredLead.year && (
                          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                            {featuredLead.year}
                          </span>
                        )}
                      </div>

                      <Link
                        to={getProjectPath(featuredLead)}
                        className="block text-xl font-bold text-zinc-900 dark:text-zinc-100 hover:text-orange-700 dark:hover:text-orange-400 transition-colors leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded"
                      >
                        {featuredLead.title}
                      </Link>

                      {featuredLead.description && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {featuredLead.description}
                        </p>
                      )}

                      {featuredLead.tech && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {featuredLead.tech.split(',').map((t) => t.trim()).filter(Boolean).map((tech) => (
                            <TechTag key={tech} label={tech} />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        {featuredLead.liveUrl && (
                          <a
                            href={featuredLead.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-xs font-medium bg-orange-700 hover:bg-orange-800 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                          >
                            <Globe size={13} aria-hidden="true" />
                            Live Demo
                          </a>
                        )}
                        {featuredLead.githubUrl && (
                          <a
                            href={featuredLead.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                          >
                            <Github size={13} aria-hidden="true" />
                            GitHub
                          </a>
                        )}
                      </div>

                      <Link
                        to={getProjectPath(featuredLead)}
                        className="inline-flex items-center gap-1 px-2 min-h-[44px] sm:min-h-0 sm:py-2 text-xs font-semibold text-orange-700 dark:text-orange-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                      >
                        <span>Baca Detail</span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {remaining.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {remaining.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              )}
            </div>
          );
        })()
      )}
    </div>
  );
}
