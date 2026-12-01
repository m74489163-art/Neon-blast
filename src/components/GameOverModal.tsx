import React from 'react';
import { ConfettiBurst } from './ConfettiBurst';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  onRestart: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  isNewBest,
  onRestart,
  onBackToTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-heading"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 px-5"
    >
      {isNewBest && <ConfettiBurst />}
      <div className="relative z-10 w-full max-w-[340px] rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-[#11172D]">
        <h2
          id="gameover-heading"
          className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          {isNewBest ? 'New Best Score!' : 'Game Over'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          No moves left
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-[#18203A]">
            <div className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              Score
            </div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-[#18203A]">
            <div className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              Best
            </div>
            <div className="mt-1 text-2xl font-extrabold text-cyan-600 tabular-nums dark:text-cyan-400">
              {bestScore.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="h-12 w-full cursor-pointer rounded-2xl bg-cyan-500 text-base font-bold text-slate-950 shadow-[0_6px_18px_rgba(6,182,212,0.3)] transition-transform duration-150 hover:bg-cyan-400 active:scale-95 dark:bg-cyan-400 dark:hover:bg-cyan-300"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="h-11 w-full cursor-pointer rounded-2xl text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
};
