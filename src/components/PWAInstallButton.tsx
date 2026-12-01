import React, { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  // Hide when running inside an already-installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      install().catch(() => {});
      return;
    }
    setShowGuide(true);
  };

  const buttonLabel = isInstallable
    ? 'Install App'
    : isIOS
      ? 'Install on iPhone'
      : 'Install on Phone';

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={handleClick}
        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/85 px-4 text-sm font-semibold text-slate-700 shadow-xs transition-transform duration-150 hover:bg-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 dark:border-slate-700/90 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:bg-slate-800/90"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-cyan-600 dark:text-cyan-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
        <span>{buttonLabel}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#11172D]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="pwa-guide-title"
                className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
              >
                {isIOS ? 'Install on iPhone / iPad' : 'Install Neon Blast'}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="rounded-xl bg-slate-100/90 px-3 py-2.5 dark:bg-slate-900/80">
                  1. Open this game in <strong>Safari</strong>.
                </li>
                <li className="rounded-xl bg-slate-100/90 px-3 py-2.5 dark:bg-slate-900/80">
                  2. Tap the <strong>Share</strong> icon in the toolbar.
                </li>
                <li className="rounded-xl bg-slate-100/90 px-3 py-2.5 dark:bg-slate-900/80">
                  3. Tap <strong>Add to Home Screen</strong>, then{' '}
                  <strong>Add</strong>.
                </li>
              </ol>
            ) : (
              <div className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="rounded-xl bg-slate-100/90 p-3 dark:bg-slate-900/80">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Android (Chrome)
                  </div>
                  <p className="mt-1">
                    Open the game link in Chrome, tap the menu{' '}
                    <strong>⋮</strong>, and choose{' '}
                    <strong>Add to home screen</strong> →{' '}
                    <strong>Install</strong>.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-100/90 p-3 dark:bg-slate-900/80">
                  <div className="font-bold text-slate-900 dark:text-white">
                    iPhone / iPad (Safari)
                  </div>
                  <p className="mt-1">
                    Open in Safari, tap <strong>Share</strong>, then tap{' '}
                    <strong>Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 h-11 w-full cursor-pointer rounded-xl bg-cyan-500 text-sm font-bold text-slate-950 transition-transform active:scale-95 dark:bg-cyan-400"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
