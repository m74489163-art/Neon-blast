import React from 'react';
import { NEON_PALETTE } from '../game/colors';
import { createTitleShowcaseGrid } from '../game/engine';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  bestScore: number;
  isDark: boolean;
  isMuted: boolean;
  voiceEnabled: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onOpenVoice: () => void;
  onStart: () => void;
}

const SHOWCASE_GRID = createTitleShowcaseGrid();

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  isDark,
  isMuted,
  voiceEnabled,
  onToggleTheme,
  onToggleMute,
  onOpenVoice,
  onStart,
}) => {
  return (
    <div className="relative flex h-[100dvh] w-full flex-col items-center justify-between overflow-hidden px-5 py-5 sm:py-8">
      {/* Top utility row */}
      <div className="flex w-full max-w-[440px] items-center justify-between">
        <div className="text-sm font-semibold tracking-tight text-slate-600 dark:text-slate-300 tabular-nums">
          {bestScore > 0 ? `Best ${bestScore.toLocaleString()}` : '8×8 Puzzle'}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenVoice}
            aria-label="Game voice settings"
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-transform duration-150 active:scale-95 ${
              voiceEnabled
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/35 dark:bg-cyan-400/10 dark:text-cyan-300'
                : 'border-slate-200/90 bg-white/80 text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-700 transition-transform duration-150 active:scale-95 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200"
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-700 transition-transform duration-150 active:scale-95 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200"
          >
            {isMuted ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Centerpiece: SVG title lockup + live Neon 8x8 showcase */}
      <div className="flex w-full max-w-[440px] flex-col items-center gap-4 sm:gap-5">
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 260 66"
            className="h-14 w-auto sm:h-16"
            role="img"
            aria-label="Neon Blast"
          >
            <defs>
              <linearGradient id="nb-cyan" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
              <linearGradient id="nb-pink" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="100%" stopColor="#E11D48" />
              </linearGradient>
              <linearGradient id="nb-lime" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#BEF264" />
                <stop offset="100%" stopColor="#22C55E" />
              </linearGradient>
            </defs>
            {/* Geometric 2x2 L-cluster emblem */}
            <rect x="6" y="13" width="16" height="16" rx="4" fill="url(#nb-cyan)" />
            <rect x="25" y="13" width="16" height="16" rx="4" fill="url(#nb-pink)" />
            <rect x="6" y="32" width="16" height="16" rx="4" fill="url(#nb-lime)" />
            <rect x="25" y="32" width="16" height="16" rx="4" fill="none" stroke={isDark ? '#334155' : '#CBD5E1'} strokeWidth="2.5" strokeDasharray="3 3" />

            <text
              x="54"
              y="39"
              fill={isDark ? '#F8FAFC' : '#0F172A'}
              fontSize="30"
              fontWeight="800"
              letterSpacing="-0.5"
              fontFamily="'Outfit', system-ui, sans-serif"
            >
              NEON BLAST
            </text>
            <rect x="55" y="47" width="44" height="4" rx="2" fill="url(#nb-cyan)" />
            <rect x="104" y="47" width="24" height="4" rx="2" fill="url(#nb-pink)" />
            <rect x="133" y="47" width="14" height="4" rx="2" fill="url(#nb-lime)" />
          </svg>
        </div>

        {/* Interactive live showcase grid */}
        <div
          aria-hidden="true"
          className="aspect-square w-[min(74vw,38dvh,310px)] rounded-2xl border border-slate-200/90 bg-slate-200/75 p-2 shadow-sm dark:border-slate-800 dark:bg-[#101528]"
        >
          <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-1">
            {SHOWCASE_GRID.map((row, rIdx) =>
              row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`h-full w-full rounded-[6px] ${
                    cell
                      ? `${NEON_PALETTE[cell].bgClass} ${NEON_PALETTE[cell].glowClass}`
                      : 'bg-slate-100 dark:bg-[#18203A]'
                  }`}
                />
              )),
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="h-13 min-w-[200px] cursor-pointer rounded-2xl bg-cyan-500 px-10 text-lg font-bold tracking-wide text-slate-950 shadow-[0_6px_20px_rgba(6,182,212,0.35)] transition-transform duration-150 hover:bg-cyan-400 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 dark:bg-cyan-400 dark:text-slate-950 dark:shadow-[0_0_24px_rgba(34,211,238,0.45)] dark:hover:bg-cyan-300"
          >
            Play
          </button>
          <PWAInstallButton />
        </div>
      </div>

      {/* Single flat control hint */}
      <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        Drag blocks onto the 8×8 grid · Space or Enter to play
      </p>
    </div>
  );
};
