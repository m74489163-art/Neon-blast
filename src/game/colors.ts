import { NeonColorId } from './types';

export interface NeonSwatch {
  /** Primary block gradient / fill */
  bgClass: string;
  /** Subtle inner rim + outer neon glow in dark mode, crisp tint in light mode */
  glowClass: string;
  /** Ghost preview style on valid drop cells */
  ghostClass: string;
  /** Highlight border/tint for rows/cols about to clear */
  telegraphClass: string;
  /** Hex for floating combo callouts or SVG accents */
  hex: string;
}

export const NEON_PALETTE: Record<NeonColorId, NeonSwatch> = {
  cyan: {
    bgClass:
      'bg-gradient-to-br from-cyan-300 via-cyan-400 to-sky-500 dark:from-cyan-300 dark:via-cyan-400 dark:to-cyan-500 border border-cyan-200/80 dark:border-cyan-200/70',
    glowClass:
      'shadow-[0_2px_6px_rgba(6,182,212,0.32),inset_0_2px_3px_rgba(255,255,255,0.65)] dark:shadow-[0_0_12px_rgba(34,211,238,0.55),inset_0_2px_3px_rgba(255,255,255,0.6)]',
    ghostClass:
      'bg-cyan-400/30 dark:bg-cyan-400/28 border-2 border-cyan-500/80 dark:border-cyan-300/85',
    telegraphClass:
      'ring-2 ring-cyan-400/80 dark:ring-cyan-300/80 brightness-110',
    hex: '#22D3EE',
  },
  magenta: {
    bgClass:
      'bg-gradient-to-br from-pink-400 via-fuchsia-500 to-rose-500 dark:from-pink-400 dark:via-fuchsia-500 dark:to-pink-600 border border-pink-200/80 dark:border-pink-200/70',
    glowClass:
      'shadow-[0_2px_6px_rgba(236,72,153,0.34),inset_0_2px_3px_rgba(255,255,255,0.6)] dark:shadow-[0_0_12px_rgba(244,63,94,0.55),inset_0_2px_3px_rgba(255,255,255,0.55)]',
    ghostClass:
      'bg-fuchsia-500/28 dark:bg-pink-500/28 border-2 border-fuchsia-500/80 dark:border-pink-300/85',
    telegraphClass:
      'ring-2 ring-pink-400/80 dark:ring-pink-300/80 brightness-110',
    hex: '#F43F5E',
  },
  lime: {
    bgClass:
      'bg-gradient-to-br from-lime-300 via-lime-400 to-emerald-500 dark:from-lime-300 dark:via-lime-400 dark:to-emerald-500 border border-lime-100/85 dark:border-lime-200/75',
    glowClass:
      'shadow-[0_2px_6px_rgba(132,204,22,0.32),inset_0_2px_3px_rgba(255,255,255,0.65)] dark:shadow-[0_0_12px_rgba(163,230,53,0.5),inset_0_2px_3px_rgba(255,255,255,0.6)]',
    ghostClass:
      'bg-lime-400/32 dark:bg-lime-400/26 border-2 border-lime-600/75 dark:border-lime-300/85',
    telegraphClass:
      'ring-2 ring-lime-500/80 dark:ring-lime-300/80 brightness-110',
    hex: '#A3E635',
  },
  amber: {
    bgClass:
      'bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 dark:from-amber-300 dark:via-amber-400 dark:to-orange-500 border border-amber-100/85 dark:border-amber-200/75',
    glowClass:
      'shadow-[0_2px_6px_rgba(245,158,11,0.34),inset_0_2px_3px_rgba(255,255,255,0.65)] dark:shadow-[0_0_12px_rgba(251,191,36,0.52),inset_0_2px_3px_rgba(255,255,255,0.6)]',
    ghostClass:
      'bg-amber-400/30 dark:bg-amber-400/26 border-2 border-amber-500/85 dark:border-amber-300/85',
    telegraphClass:
      'ring-2 ring-amber-400/85 dark:ring-amber-300/85 brightness-110',
    hex: '#FBBF24',
  },
  violet: {
    bgClass:
      'bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600 dark:from-violet-400 dark:via-purple-500 dark:to-indigo-500 border border-violet-200/80 dark:border-violet-200/70',
    glowClass:
      'shadow-[0_2px_6px_rgba(139,92,246,0.34),inset_0_2px_3px_rgba(255,255,255,0.55)] dark:shadow-[0_0_12px_rgba(167,139,250,0.55),inset_0_2px_3px_rgba(255,255,255,0.5)]',
    ghostClass:
      'bg-violet-500/28 dark:bg-violet-400/28 border-2 border-violet-500/80 dark:border-violet-300/85',
    telegraphClass:
      'ring-2 ring-violet-400/85 dark:ring-violet-300/85 brightness-110',
    hex: '#A78BFA',
  },
  orange: {
    bgClass:
      'bg-gradient-to-br from-orange-300 via-orange-500 to-red-500 dark:from-orange-400 dark:via-orange-500 dark:to-red-500 border border-orange-100/80 dark:border-orange-200/70',
    glowClass:
      'shadow-[0_2px_6px_rgba(249,115,22,0.34),inset_0_2px_3px_rgba(255,255,255,0.6)] dark:shadow-[0_0_12px_rgba(251,146,60,0.55),inset_0_2px_3px_rgba(255,255,255,0.55)]',
    ghostClass:
      'bg-orange-500/28 dark:bg-orange-400/28 border-2 border-orange-500/80 dark:border-orange-300/85',
    telegraphClass:
      'ring-2 ring-orange-400/85 dark:ring-orange-300/85 brightness-110',
    hex: '#FB923C',
  },
};
