import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/95 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-lg backdrop-blur-xs"
    >
      <span className="h-2 w-2 rounded-full bg-slate-950 animate-pulse" />
      <span>Offline · Puzzle playable without internet</span>
    </div>
  );
};
