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
  MessageSquare,
  Send,
  Trash2,
  Clock,
  Palette,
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
import {
  fetchBioProfile,
  fetchProfileExtended,
  fetchGuestbookNotes,
  addGuestbookNote,
  deleteGuestbookNote,
} from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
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

        {/* Location, Local Time & Email Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
            <MapPin size={13} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
            <span>{profile.location}</span>
          </div>

          <LocalClockPill />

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

      {/* Colophon & Design Spec Section */}
      <ColophonSection />

      {/* Guestbook / Sticky Notes Section */}
      <GuestbookSection />
    </div>
  );
}

function LocalClockPill() {
  const [timeStr, setTimeStr] = useState(() =>
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeStr(
        new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono tabular-nums"
      title="Waktu lokal Jakarta (WIB)"
    >
      <Clock size={13} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
      <span>{timeStr} WIB</span>
    </div>
  );
}

const PALETTE_SWATCHES = [
  { name: 'Ivory Paper', hex: '#f9f8f6' },
  { name: 'Ink Zinc', hex: '#18181b' },
  { name: 'Terracotta', hex: '#c2410c' },
  { name: 'Amber Accent', hex: '#fb923c' },
];

function ColophonSection() {
  const { showToast } = useToast();

  const handleCopyHex = (hex) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(hex);
    showToast(`Kode warna ${hex} disalin.`);
  };

  return (
    <section className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-800 dark:text-zinc-200">
          <Palette size={16} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
          Colophon
        </h2>
        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
          The Engineer&apos;s Notebook
        </span>
      </div>

      <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Dibangun dengan React 19, Vite, Tailwind CSS, dan Firebase. Dirancang tenang seperti buku catatan pribadi.
          </p>
        </div>

        {/* Font Specimen */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="p-3 rounded-lg bg-[#f9f8f6] dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Plus Jakarta Sans</span>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Aa Bb Cc 0123
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#f9f8f6] dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-1">
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">JetBrains Mono</span>
            <p className="text-sm font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              Aa Bb Cc 0123
            </p>
          </div>
        </div>

        {/* Interactive Palette Swatches */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            Palet Warna (klik untuk salin hex)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PALETTE_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => handleCopyHex(swatch.hex)}
                className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#f9f8f6] dark:bg-zinc-950/60 hover:border-orange-700 dark:hover:border-orange-400 transition-colors cursor-pointer text-left"
                title={`Salin ${swatch.hex}`}
              >
                <span
                  className="w-4 h-4 rounded-sm border border-zinc-300 dark:border-zinc-700 shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-mono text-zinc-700 dark:text-zinc-300 truncate">
                  {swatch.hex}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function GuestbookSection() {
  const { currentUser, isAdmin, loginGoogle } = useAuth();
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [nameInput, setNameInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchGuestbookNotes(18).then((list) => setNotes(list));
  }, []);

  useEffect(() => {
    if (currentUser?.displayName && !nameInput) {
      setNameInput(currentUser.displayName);
    }
  }, [currentUser?.displayName, nameInput]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const senderName = (currentUser?.displayName || nameInput).trim();
    const cleanMessage = messageInput.trim();

    if (!senderName || !cleanMessage) {
      setErrorMsg('Nama dan pesan singkat wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await addGuestbookNote({
        name: senderName,
        message: cleanMessage,
        uid: currentUser?.uid || '',
        photoURL: currentUser?.photoURL || '',
      });
      setNotes((prev) => [saved, ...prev]);
      setMessageInput('');
      showToast('Catatan berhasil ditempel di Buku Tamu.');
    } catch {
      setErrorMsg('Gagal mengirim catatan. Coba lagi nanti.');
      showToast('Gagal mengirim catatan.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteGuestbookNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Catatan dihapus.');
    } catch {
      setErrorMsg('Gagal menghapus catatan.');
      showToast('Gagal menghapus catatan.', 'error');
    }
  };

  return (
    <section className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-800 dark:text-zinc-200">
          <MessageSquare size={16} className="text-orange-700 dark:text-orange-400" aria-hidden="true" />
          Buku Tamu
        </h2>
        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
          {notes.length} catatan
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={40}
            value={currentUser?.displayName || nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            disabled={Boolean(currentUser?.displayName)}
            placeholder="Nama kamu"
            className="sm:w-44 px-3 py-2 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-[#f9f8f6] dark:bg-zinc-950/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-700 disabled:opacity-75"
          />
          <input
            type="text"
            maxLength={220}
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Tinggalkan catatan singkat atau sapaan..."
            className="flex-1 px-3 py-2 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-[#f9f8f6] dark:bg-zinc-950/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-700"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {!currentUser ? (
            <button
              type="button"
              onClick={loginGoogle}
              className="text-[11px] font-medium text-orange-700 dark:text-orange-400 hover:underline cursor-pointer"
            >
              Atau masuk dengan Google
            </button>
          ) : (
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Masuk sebagai {currentUser.displayName || currentUser.email}
            </span>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-0 sm:py-1.5 rounded-lg text-xs font-medium bg-orange-700 hover:bg-orange-800 text-white transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
          >
            <Send size={13} aria-hidden="true" />
            <span>{submitting ? 'Mengirim...' : 'Tempel Catatan'}</span>
          </button>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-700 dark:text-rose-400">{errorMsg}</p>
        )}
      </form>

      {notes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {notes.map((note) => {
            const canDelete = isAdmin || (currentUser?.uid && note.uid === currentUser.uid);
            return (
              <div
                key={note.id}
                className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-2 flex flex-col justify-between"
              >
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed break-words">
                  "{note.message}"
                </p>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
                  <span className="text-[11px] font-mono text-orange-700 dark:text-orange-400 truncate">
                    {note.name}
                  </span>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(note.id)}
                      aria-label="Hapus catatan"
                      className="p-1 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
