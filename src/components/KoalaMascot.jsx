import React, { useMemo, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const GREETINGS = [
  'Lagi baca apa hari ini?',
  'Catatan baru selalu seru.',
  'Ngopi dulu sambil baca.',
  'Ada ide menarik buat ditulis?',
];

const EASTER_EGG_NOTES = [
  'Easter egg! Koala lagi nyatet ide rahasia.',
  'Fun fact: Koala di sini pakai kacamata pas mode malam.',
  'Terima kasih sudah mampir ke catatan kecil ini.',
];

function getTimeBasedGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour <= 10) return 'Selamat pagi! Yuk mulai baca.';
  if (hour >= 11 && hour <= 14) return 'Selamat siang! Semangat beraktivitas.';
  if (hour >= 15 && hour <= 17) return 'Sore santai, pas buat baca catatan.';
  if (hour >= 18 && hour <= 22) return 'Selamat malam! Nyaman buat baca.';
  return 'Masih begadang ngoding atau baca nih?';
}

export default function KoalaMascot() {
  const { isDark } = useTheme();
  const [clickCount, setClickCount] = useState(0);
  const [isWaving, setIsWaving] = useState(false);

  const timeGreeting = useMemo(() => getTimeBasedGreeting(), []);
  const easterEggActive = clickCount > 0 && clickCount % 5 === 0;

  const bubbleText = useMemo(() => {
    if (clickCount === 0) {
      return isDark ? `${timeGreeting}` : timeGreeting;
    }
    if (easterEggActive) {
      const eggIdx = Math.floor(clickCount / 5 - 1) % EASTER_EGG_NOTES.length;
      return EASTER_EGG_NOTES[eggIdx];
    }
    return GREETINGS[(clickCount - 1) % GREETINGS.length];
  }, [clickCount, easterEggActive, isDark, timeGreeting]);

  const handleInteract = () => {
    setIsWaving(true);
    setClickCount((prev) => prev + 1);
    setTimeout(() => setIsWaving(false), 900);
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Subtle speech bubble */}
      <div
        aria-live="polite"
        className={`mb-2 px-3 py-1.5 rounded-xl border text-xs font-medium shadow-[0_2px_8px_rgba(24,24,27,0.05)] transition-colors duration-200 max-w-[230px] text-center ${
          easterEggActive
            ? 'bg-orange-50 dark:bg-orange-950/80 border-orange-300 dark:border-orange-800 text-orange-800 dark:text-orange-200'
            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
        }`}
      >
        {bubbleText}
      </div>

      {/* Interactive Koala Button */}
      <button
        type="button"
        onClick={handleInteract}
        aria-label="Sapa koala di beranda"
        title="Klik untuk menyapa koala"
        className={`group relative p-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-orange-700 dark:hover:border-orange-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
          isWaving ? 'koala-active' : ''
        }`}
      >
        <svg
          width="136"
          height="136"
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="koala-svg w-28 h-28 sm:w-32 sm:h-32 overflow-visible"
          aria-hidden="true"
        >
          {/* Soft desk shadow */}
          <ellipse cx="70" cy="124" rx="40" ry="6" className="fill-zinc-200/80 dark:fill-zinc-800/80" />

          {/* Left Ear */}
          <g className="koala-ear-left">
            <circle cx="34" cy="52" r="20" className="fill-zinc-400 dark:fill-zinc-600" />
            <circle cx="35" cy="53" r="11" className="fill-orange-100 dark:fill-zinc-500" />
          </g>

          {/* Right Ear */}
          <g className="koala-ear-right">
            <circle cx="106" cy="52" r="20" className="fill-zinc-400 dark:fill-zinc-600" />
            <circle cx="105" cy="53" r="11" className="fill-orange-100 dark:fill-zinc-500" />
          </g>

          {/* Body */}
          <ellipse cx="70" cy="103" rx="28" ry="22" className="fill-zinc-400 dark:fill-zinc-600" />
          <ellipse cx="70" cy="105" rx="17" ry="15" className="fill-zinc-100 dark:fill-zinc-700" />

          {/* Head */}
          <ellipse cx="70" cy="64" rx="34" ry="29" className="fill-zinc-300 dark:fill-zinc-500" />

          {/* Cheeks */}
          <ellipse cx="47" cy="72" rx="6" ry="3.5" className="fill-orange-300/60 dark:fill-orange-400/35" />
          <ellipse cx="93" cy="72" rx="6" ry="3.5" className="fill-orange-300/60 dark:fill-orange-400/35" />

          {/* Eyes (blink via CSS) */}
          <g className="koala-eyes">
            <circle cx="53" cy="61" r="4.2" className="fill-zinc-900 dark:fill-zinc-950" />
            <circle cx="51.6" cy="59.6" r="1.4" className="fill-white" />
            <circle cx="87" cy="61" r="4.2" className="fill-zinc-900 dark:fill-zinc-950" />
            <circle cx="85.6" cy="59.6" r="1.4" className="fill-white" />
          </g>

          {/* Reading glasses in Dark Mode */}
          {isDark && (
            <g className="text-orange-400">
              <circle cx="53" cy="61" r="9.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
              <circle cx="87" cy="61" r="9.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
              <line x1="62.5" y1="61" x2="77.5" y2="61" stroke="currentColor" strokeWidth="1.8" />
            </g>
          )}

          {/* Koala Nose */}
          <ellipse cx="70" cy="68" rx="7.5" ry="10" className="fill-zinc-800 dark:fill-zinc-900" />
          <ellipse cx="68" cy="64" rx="2" ry="3" className="fill-zinc-600/60 dark:fill-zinc-700/60" />

          {/* Gentle Smile */}
          <path
            d="M65 81 Q70 85 75 81"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="text-zinc-800 dark:text-zinc-900"
          />

          {/* Terracotta Notebook held in paws */}
          <rect
            x="48"
            y="95"
            width="44"
            height="28"
            rx="4"
            className="fill-orange-700 dark:fill-orange-600"
          />
          <rect
            x="52"
            y="95"
            width="4"
            height="28"
            className="fill-orange-900/50 dark:fill-orange-900/60"
          />
          <line x1="62" y1="104" x2="84" y2="104" stroke="#ffedd5" strokeWidth="2" strokeLinecap="round" />
          <line x1="62" y1="111" x2="78" y2="111" stroke="#ffedd5" strokeWidth="2" strokeLinecap="round" />

          {/* Left Paw */}
          <ellipse cx="48" cy="108" rx="8" ry="6" className="fill-zinc-400 dark:fill-zinc-500" />

          {/* Right Waving Paw */}
          <g className="koala-paw-right">
            <ellipse cx="94" cy="104" rx="8" ry="6" className="fill-zinc-400 dark:fill-zinc-500" />
          </g>
        </svg>
      </button>
    </div>
  );
}
