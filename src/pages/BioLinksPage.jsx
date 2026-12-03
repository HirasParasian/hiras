import React, { useState, useEffect } from 'react';
import {
  Globe,
  BookOpen,
  PenTool,
  Scissors,
  Mail,
  MapPin,
  Check,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import {
  Github,
  Instagram,
  Youtube,
  Threads,
  Tiktok,
  Spotify,
  Roblox,
} from '../components/Icons';
import { bioProfile, bioLinkGroups } from '../data/linksData';
import { fetchBioProfile, fetchProfileExtended } from '../services/firebase';
import ThemeToggle from '../components/ThemeToggle';
import { usePageSEO } from '../hooks/usePageSEO';

// Mapping icon identifier to React component
const iconMap = {
  Globe,
  BookOpen,
  PenTool,
  Github,
  Instagram,
  AtSign: Threads,
  Video: Tiktok,
  Scissors,
  Youtube,
  Music: Spotify,
  Gamepad2: Roblox,
};

export default function BioLinksPage() {
  usePageSEO({
    title: 'Tentang Saya, Karir & Kontak',
    description: 'Profil profesional Hiras Parasian: Software Engineer, riwayat pengalaman kerja, pendidikan, dan tautan sosial.',
    url: 'https://www.hiras.my.id/me',
  });

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [profile, setProfile] = useState(() => {
    try {
      const cached = localStorage.getItem('hiras_bio_profile');
      return cached ? { ...bioProfile, ...JSON.parse(cached) } : bioProfile;
    } catch {
      return bioProfile;
    }
  });
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const cloudProfile = await fetchBioProfile();
        if (cloudProfile && cloudProfile.name) {
          setProfile((prev) => ({ ...prev, ...cloudProfile }));
        }
      } catch (err) {
        console.warn('Load bio profile warning:', err);
      }
    };

    const loadExtended = async () => {
      try {
        const data = await fetchProfileExtended();
        if (data) {
          setExperience(Array.isArray(data.experience) ? data.experience : []);
          setEducation(Array.isArray(data.education) ? data.education : []);
        }
      } catch (err) {
        console.warn('Load profile extended warning:', err);
      }
    };

    loadProfile();
    loadExtended();
  }, []);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(profile.email || bioProfile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10 sm:py-16 space-y-8">
      {/* Bio Header Card */}
      <div className="flex flex-col items-center text-center space-y-4">
        {/* Avatar with crisp border */}
        <div className="relative">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-0.5 bg-zinc-200 dark:bg-zinc-800">
            <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-zinc-900 border-2 border-white dark:border-zinc-950 flex items-center justify-center">
              <img
                src={profile.avatar || "/icon-h.png"}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <span
            className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950"
            title={profile.status || "Tersedia"}
          />
        </div>

        {/* Name and Role */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            {profile.name}
          </h1>

          <p className="text-xs font-mono text-orange-700 dark:text-orange-400 font-medium">
            {profile.tagline || 'Software Engineer / Penikmat Buku'}
          </p>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto pt-1 leading-relaxed">
            {profile.bio}
          </p>
        </div>

        {/* Location & Email Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
            <MapPin size={13} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
            <span>{profile.location}</span>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            title="Klik untuk salin email"
          >
            {copiedEmail ? (
              <Check size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Mail size={13} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
            )}
            <span>{copiedEmail ? 'Email Disalin!' : (profile.email || bioProfile.email)}</span>
          </button>

          <ThemeToggle />
        </div>
      </div>

      {/* Grouped Link Cards */}
      <div className="space-y-6 pt-2">
        {bioLinkGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 px-1">
              {group.category}
            </h2>

            <div className="space-y-2.5">
              {group.links.map((link) => {
                const IconComponent = iconMap[link.icon] || Globe;
                const isInternal = link.url.startsWith('/');

                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target={isInternal ? '_self' : '_blank'}
                    rel={isInternal ? '' : 'noreferrer'}
                    className={`group relative flex items-center justify-between p-3.5 sm:p-4 min-h-[56px] rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
                      link.featured
                        ? 'bg-orange-700 hover:bg-orange-800 border-orange-700 text-white'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-orange-700 dark:hover:border-orange-400'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          link.featured
                            ? 'bg-white/15 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 group-hover:bg-orange-50 dark:group-hover:bg-orange-950/60 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors'
                        }`}
                      >
                        <IconComponent size={20} aria-hidden="true" />
                      </div>

                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <h3
                            className={`font-semibold text-sm ${
                              link.featured
                                ? 'text-white'
                                : 'text-zinc-900 dark:text-zinc-100 group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors'
                            }`}
                          >
                            {link.title}
                          </h3>
                          {link.badge && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white text-orange-800">
                              {link.badge}
                            </span>
                          )}
                        </div>
                        {link.subtitle && (
                          <p
                            className={`text-xs ${
                              link.featured
                                ? 'text-orange-100'
                                : 'text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            {link.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className={`p-1.5 rounded-lg opacity-80 group-hover:opacity-100 transition-opacity ${
                        link.featured ? 'text-white' : 'text-zinc-500 group-hover:text-orange-700 dark:group-hover:text-orange-400'
                      }`}
                    >
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Work Experience Section */}
      {experience.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-800 dark:text-zinc-200">
            <Briefcase size={16} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
            Pengalaman Kerja
          </h2>
          <div className="space-y-3">
            {experience.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              >
                {/* Logo / Initial */}
                <div className="shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
                  {item.logo ? (
                    <img src={item.logo} alt={item.company} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
                      {(item.company || 'C').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 leading-snug">
                    {item.role}
                  </p>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300">{item.company}</p>
                  {item.period && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">{item.period}</p>
                  )}
                  {item.description && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education Section */}
      {education.length > 0 && (
        <div className="space-y-4 pt-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-800 dark:text-zinc-200">
            <GraduationCap size={16} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
            Pendidikan
          </h2>
          <div className="space-y-3">
            {education.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              >
                {/* Logo / Initial */}
                <div className="shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
                  {item.logo ? (
                    <img src={item.logo} alt={item.institution} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
                      {(item.institution || 'I').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 leading-snug">
                    {item.degree}
                  </p>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300">{item.institution}</p>
                  {item.period && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">{item.period}</p>
                  )}
                  {item.description && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
