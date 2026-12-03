import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

function EucalyptusLeft({ sleeping, reaction, onToggleSleep }) {
  return (
    <div className="fixed left-1 2xl:left-5 bottom-0 z-10 hidden xl:block pointer-events-none select-none">
      <div className="relative">
        {reaction && (
          <div className="absolute top-[38px] left-[30px] z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 shadow-xs">
            {reaction}
          </div>
        )}
        <button
        type="button"
        onClick={onToggleSleep}
        aria-label={sleeping ? 'Bangunkan koala di pohon kiri' : 'Koala di pohon kiri'}
        title={sleeping ? 'Klik untuk membangunkan koala' : 'Koala lagi santai di dahan'}
        className="pointer-events-auto group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded-xl opacity-85 hover:opacity-100 transition-opacity"
      >
        <svg
          width="136"
          height="230"
          viewBox="0 0 136 230"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          {/* Tree Trunk & Branch */}
          <g className="tree-sway">
            <path
              d="M20 230 C22 180, 26 130, 32 76"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              className="text-zinc-300 dark:text-zinc-800"
            />
            <path
              d="M28 136 C54 124, 78 122, 108 112"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className="text-zinc-300 dark:text-zinc-800"
            />
            {/* Eucalyptus Leaves */}
            <ellipse cx="32" cy="52" rx="22" ry="11" transform="rotate(-20 32 52)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="52" cy="68" rx="18" ry="9" transform="rotate(15 52 68)" className="fill-emerald-700/20 dark:fill-emerald-500/15" />
            <ellipse cx="18" cy="72" rx="16" ry="8" transform="rotate(-35 18 72)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="106" cy="98" rx="15" ry="7.5" transform="rotate(-15 106 98)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="116" cy="116" rx="13" ry="6.5" transform="rotate(22 116 116)" className="fill-emerald-700/20 dark:fill-emerald-500/15" />
          </g>

          {/* Drifting Eucalyptus Leaves */}
          <ellipse cx="46" cy="76" rx="5.5" ry="2.8" className="leaf-fall-1 fill-emerald-700/35 dark:fill-emerald-400/30" />
          <ellipse cx="96" cy="108" rx="4.5" ry="2.3" className="leaf-fall-2 fill-emerald-700/30 dark:fill-emerald-400/25" />

          {/* Clinging Koala on Branch */}
          <g className="koala-svg">
            {/* Body */}
            <ellipse cx="64" cy="112" rx="17" ry="15" className="fill-zinc-400 dark:fill-zinc-600" />
            <ellipse cx="65" cy="114" rx="10" ry="9" className="fill-zinc-100 dark:fill-zinc-700" />
            {/* Paw holding branch */}
            <ellipse cx="52" cy="120" rx="6" ry="5" className="fill-zinc-500 dark:fill-zinc-500" />
            <ellipse cx="75" cy="118" rx="6" ry="5" className="fill-zinc-500 dark:fill-zinc-500" />

            {/* Ears */}
            <g className="koala-ear-left">
              <circle cx="47" cy="79" r="10" className="fill-zinc-400 dark:fill-zinc-600" />
              <circle cx="48" cy="80" r="5.5" className="fill-orange-100 dark:fill-zinc-500" />
            </g>
            <g className="koala-ear-right">
              <circle cx="83" cy="79" r="10" className="fill-zinc-400 dark:fill-zinc-600" />
              <circle cx="82" cy="80" r="5.5" className="fill-orange-100 dark:fill-zinc-500" />
            </g>

            {/* Head */}
            <ellipse cx="65" cy="87" rx="18" ry="15" className="fill-zinc-300 dark:fill-zinc-500" />

            {/* Eyes: closed curve when sleeping, blinking circle when awake */}
            {sleeping ? (
              <g className="text-zinc-800 dark:text-zinc-950">
                <path d="M54 85 Q57 88 60 85" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M70 85 Q73 88 76 85" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ) : (
              <g className="koala-eyes">
                <circle cx="57" cy="85" r="2.3" className="fill-zinc-900 dark:fill-zinc-950" />
                <circle cx="73" cy="85" r="2.3" className="fill-zinc-900 dark:fill-zinc-950" />
              </g>
            )}

            {/* Nose */}
            <ellipse cx="65" cy="89" rx="4" ry="5.5" className="fill-zinc-800 dark:fill-zinc-900" />

            {/* Floating Zzz when sleeping */}
            {sleeping && (
              <g className="fill-orange-700 dark:fill-orange-400 font-mono font-bold">
                <text x="82" y="68" fontSize="10" className="koala-zzz-1">z</text>
                <text x="90" y="58" fontSize="12" className="koala-zzz-2">Z</text>
              </g>
            )}
          </g>
        </svg>
        </button>
      </div>
    </div>
  );
}

function EucalyptusRight({ sleeping, reaction, onToggleSleep }) {
  return (
    <div className="fixed right-1 2xl:right-5 bottom-0 z-10 hidden xl:block pointer-events-none select-none">
      <div className="relative">
        {reaction && (
          <div className="absolute top-[52px] right-[30px] z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-200 shadow-xs">
            {reaction}
          </div>
        )}
        <button
        type="button"
        onClick={onToggleSleep}
        aria-label={sleeping ? 'Bangunkan koala di pohon kanan' : 'Koala di pohon kanan'}
        title={sleeping ? 'Klik untuk membangunkan koala' : 'Koala lagi santai di dahan'}
        className="pointer-events-auto group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 rounded-xl opacity-85 hover:opacity-100 transition-opacity"
      >
        <svg
          width="136"
          height="250"
          viewBox="0 0 136 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          {/* Tree Trunk & Branch */}
          <g className="tree-sway">
            <path
              d="M114 250 C112 195, 108 140, 102 82"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              className="text-zinc-300 dark:text-zinc-800"
            />
            <path
              d="M106 148 C80 138, 56 136, 30 128"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className="text-zinc-300 dark:text-zinc-800"
            />
            {/* Eucalyptus Leaves */}
            <ellipse cx="102" cy="58" rx="22" ry="11" transform="rotate(18 102 58)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="82" cy="74" rx="18" ry="9" transform="rotate(-15 82 74)" className="fill-emerald-700/20 dark:fill-emerald-500/15" />
            <ellipse cx="118" cy="78" rx="16" ry="8" transform="rotate(32 118 78)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="32" cy="116" rx="15" ry="7.5" transform="rotate(16 32 116)" className="fill-emerald-700/25 dark:fill-emerald-500/20" />
            <ellipse cx="22" cy="134" rx="13" ry="6.5" transform="rotate(-22 22 134)" className="fill-emerald-700/20 dark:fill-emerald-500/15" />
          </g>

          {/* Drifting Eucalyptus Leaves */}
          <ellipse cx="86" cy="84" rx="5.5" ry="2.8" className="leaf-fall-2 fill-emerald-700/35 dark:fill-emerald-400/30" />
          <ellipse cx="38" cy="122" rx="4.5" ry="2.3" className="leaf-fall-1 fill-emerald-700/30 dark:fill-emerald-400/25" />

          {/* Resting Koala on Right Branch */}
          <g className="koala-svg">
            {/* Body */}
            <ellipse cx="68" cy="126" rx="17" ry="14" className="fill-zinc-400 dark:fill-zinc-600" />
            <ellipse cx="67" cy="128" rx="10" ry="8.5" className="fill-zinc-100 dark:fill-zinc-700" />
            {/* Tiny Terracotta leaf/book accent */}
            <rect x="60" y="124" width="14" height="10" rx="2" className="fill-orange-700 dark:fill-orange-600" />

            {/* Ears */}
            <g className="koala-ear-left">
              <circle cx="51" cy="95" r="10" className="fill-zinc-400 dark:fill-zinc-600" />
              <circle cx="52" cy="96" r="5.5" className="fill-orange-100 dark:fill-zinc-500" />
            </g>
            <g className="koala-ear-right">
              <circle cx="85" cy="95" r="10" className="fill-zinc-400 dark:fill-zinc-600" />
              <circle cx="84" cy="96" r="5.5" className="fill-orange-100 dark:fill-zinc-500" />
            </g>

            {/* Head */}
            <ellipse cx="68" cy="103" rx="18" ry="15" className="fill-zinc-300 dark:fill-zinc-500" />

            {sleeping ? (
              <g className="text-zinc-800 dark:text-zinc-950">
                <path d="M57 101 Q60 104 63 101" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M73 101 Q76 104 79 101" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ) : (
              <g className="koala-eyes">
                <circle cx="60" cy="101" r="2.3" className="fill-zinc-900 dark:fill-zinc-950" />
                <circle cx="76" cy="101" r="2.3" className="fill-zinc-900 dark:fill-zinc-950" />
              </g>
            )}

            {/* Nose */}
            <ellipse cx="68" cy="105" rx="4" ry="5.5" className="fill-zinc-800 dark:fill-zinc-900" />

            {sleeping && (
              <g className="fill-orange-700 dark:fill-orange-400 font-mono font-bold">
                <text x="42" y="84" fontSize="10" className="koala-zzz-1">z</text>
                <text x="34" y="74" fontSize="12" className="koala-zzz-2">Z</text>
              </g>
            )}
          </g>
        </svg>
        </button>
      </div>
    </div>
  );
}

export default function MarginKoalaTrees() {
  const { pathname } = useLocation();
  const [leftSleeping, setLeftSleeping] = useState(false);
  const [rightSleeping, setRightSleeping] = useState(true);
  const [leftReaction, setLeftReaction] = useState('');
  const [rightReaction, setRightReaction] = useState('');

  // Alternate naps naturally every 14s so one koala occasionally drifts off to sleep
  useEffect(() => {
    const timer = setInterval(() => {
      setLeftSleeping((prev) => !prev);
      setRightSleeping((prev) => !prev);
    }, 14000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleLeft = () => {
    setLeftSleeping((prev) => {
      const next = !prev;
      setLeftReaction(next ? 'Zzz...' : 'Hoam~ Halo!');
      setTimeout(() => setLeftReaction(''), 2000);
      return next;
    });
  };

  const handleToggleRight = () => {
    setRightSleeping((prev) => {
      const next = !prev;
      setRightReaction(next ? 'Zzz...' : 'Hoam~ Halo!');
      setTimeout(() => setRightReaction(''), 2000);
      return next;
    });
  };

  // Keep admin & private concert pages distraction-free
  if (pathname.startsWith('/admin') || pathname.startsWith('/fancam')) {
    return null;
  }

  return (
    <>
      <EucalyptusLeft sleeping={leftSleeping} reaction={leftReaction} onToggleSleep={handleToggleLeft} />
      <EucalyptusRight sleeping={rightSleeping} reaction={rightReaction} onToggleSleep={handleToggleRight} />
    </>
  );
}
