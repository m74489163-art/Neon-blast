import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BlockTray, ShapePreview } from './components/BlockTray';
import {
  ClearingCellVisual,
  ComboToast,
  GameBoard,
} from './components/GameBoard';
import { GameOverModal } from './components/GameOverModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TitleScreen } from './components/TitleScreen';
import { VoiceModal } from './components/VoiceModal';
import {
  GRID_SIZE,
  canPlaceShape,
  createEmptyGrid,
  generateTray,
  getClearPreview,
  isGameOver,
  placeShape,
} from './game/engine';
import {
  BoardGrid,
  CellCoord,
  ClearPreview,
  GamePhase,
  TrayPiece,
} from './game/types';
import { soundFX } from './utils/sound';
import { VOICE_PERSONAS, VoiceName, voiceFX } from './utils/voice';

const BEST_SCORE_KEY = 'neon_blast_best_score';
const THEME_KEY = 'neon_blast_theme';
const MUTE_KEY = 'neon_blast_muted';
const VOICE_ENABLED_KEY = 'neon_blast_voice_enabled';
const VOICE_NAME_KEY = 'neon_blast_voice_name';

interface DragState {
  piece: TrayPiece;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  boardCellPx: number;
}

function readBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function readInitialDark(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) !== 'light';
  } catch {
    return true;
  }
}

function readInitialMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function readInitialVoiceEnabled(): boolean {
  try {
    return localStorage.getItem(VOICE_ENABLED_KEY) !== '0';
  } catch {
    return true;
  }
}

function readInitialVoiceName(): VoiceName {
  try {
    const saved = localStorage.getItem(VOICE_NAME_KEY);
    if (VOICE_PERSONAS.some((p) => p.id === saved)) {
      return saved as VoiceName;
    }
  } catch {
    // ignore
  }
  return 'Puck';
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [phase, setPhase] = useState<GamePhase>(autostart ? 'playing' : 'title');
  const [isDark, setIsDark] = useState<boolean>(readInitialDark);
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    const muted = readInitialMuted();
    soundFX.setMuted(muted);
    return muted;
  });
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(
    readInitialVoiceEnabled,
  );
  const [voiceName, setVoiceName] = useState<VoiceName>(readInitialVoiceName);
  const [voiceModalOpen, setVoiceModalOpen] = useState<boolean>(false);

  const [grid, setGrid] = useState<BoardGrid>(() => createEmptyGrid());
  const [tray, setTray] = useState<TrayPiece[]>(() => generateTray());
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(readBestScore);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [comboStreak, setComboStreak] = useState<number>(0);
  const [dealKey, setDealKey] = useState<number>(1);

  const [recentlyPlacedKeys, setRecentlyPlacedKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [clearingCells, setClearingCells] = useState<ClearingCellVisual[]>([]);
  const [comboToast, setComboToast] = useState<ComboToast | null>(null);
  const [boardBumpKey, setBoardBumpKey] = useState<number>(0);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [ghostAnchor, setGhostAnchor] = useState<CellCoord | null>(null);
  const [clearPreview, setClearPreview] = useState<ClearPreview>({
    rows: [],
    cols: [],
  });

  const boardRef = useRef<HTMLDivElement | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const placedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync theme to <html class="dark"> and <meta name="theme-color">
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#090B14' : '#F4F6FB');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Sync game state attribute on <body>
  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  // Sync voice announcer config
  useEffect(() => {
    voiceFX.configure({ enabled: voiceEnabled, muted: isMuted, voiceName });
  }, [voiceEnabled, isMuted, voiceName]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      if (placedTimerRef.current) window.clearTimeout(placedTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      voiceFX.stop();
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundFX.setMuted(next);
      try {
        localStorage.setItem(MUTE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleVoiceEnabled = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(VOICE_ENABLED_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const selectVoice = useCallback((nextVoice: VoiceName) => {
    setVoiceName(nextVoice);
    try {
      localStorage.setItem(VOICE_NAME_KEY, nextVoice);
    } catch {
      // ignore
    }
    voiceFX.speakText('Ready! Neon Blast!', nextVoice, true).catch(() => {});
  }, []);

  const startNewGame = useCallback(() => {
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    if (placedTimerRef.current) window.clearTimeout(placedTimerRef.current);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);

    const freshGrid = createEmptyGrid();
    setGrid(freshGrid);
    setTray(generateTray(freshGrid));
    setScore(0);
    setIsNewBest(false);
    setComboStreak(0);
    setDealKey((k) => k + 1);
    setRecentlyPlacedKeys(new Set());
    setClearingCells([]);
    setComboToast(null);
    setDrag(null);
    setGhostAnchor(null);
    setClearPreview({ rows: [], cols: [] });
    setPhase('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    voiceFX.triggerCue('start');
    voiceFX.prewarmCommonCues();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (voiceModalOpen) {
        if (e.key === 'Escape') {
          setVoiceModalOpen(false);
        }
        return;
      }
      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
      } else if (phase === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
      } else if (phase === 'playing') {
        if (e.key === 'r' || e.key === 'R') {
          startNewGame();
        } else if (e.key === 'm' || e.key === 'M') {
          toggleMute();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, startNewGame, toggleMute, voiceModalOpen]);

  const computeBoardMetrics = useCallback(() => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const pad = 8; // p-2 = 8px
    const gap = 4; // gap-1 = 4px
    const innerSize = rect.width - pad * 2;
    const cellSize = (innerSize - (GRID_SIZE - 1) * gap) / GRID_SIZE;
    const pitch = cellSize + gap;
    return {
      left: rect.left + pad,
      top: rect.top + pad,
      cellSize,
      gap,
      pitch,
    };
  }, []);

  const projectPointerToAnchor = useCallback(
    (
      clientX: number,
      clientY: number,
      pointerType: string,
      piece: TrayPiece,
    ): CellCoord | null => {
      const metrics = computeBoardMetrics();
      if (!metrics) return null;

      const touchOffsetY = pointerType === 'touch' ? -56 : 0;
      const centerX = clientX;
      const centerY = clientY + touchOffsetY;

      const shapeWidth =
        piece.shape.cols * metrics.cellSize +
        Math.max(0, piece.shape.cols - 1) * metrics.gap;
      const shapeHeight =
        piece.shape.rows * metrics.cellSize +
        Math.max(0, piece.shape.rows - 1) * metrics.gap;

      const topLeftX = centerX - shapeWidth / 2;
      const topLeftY = centerY - shapeHeight / 2;

      const col = Math.round((topLeftX - metrics.left) / metrics.pitch);
      const row = Math.round((topLeftY - metrics.top) / metrics.pitch);

      if (canPlaceShape(grid, piece.shape, row, col)) {
        return { r: row, c: col };
      }
      return null;
    },
    [computeBoardMetrics, grid],
  );

  const handlePiecePointerDown = useCallback(
    (piece: TrayPiece, e: React.PointerEvent<HTMLButtonElement>) => {
      if (phase !== 'playing' || piece.used) return;
      e.preventDefault();
      soundFX.playPickup();

      const metrics = computeBoardMetrics();
      const boardCellPx = metrics ? metrics.cellSize : 34;

      const initialAnchor = projectPointerToAnchor(
        e.clientX,
        e.clientY,
        e.pointerType,
        piece,
      );
      setGhostAnchor(initialAnchor);
      setClearPreview(
        initialAnchor
          ? getClearPreview(grid, piece.shape, initialAnchor.r, initialAnchor.c)
          : { rows: [], cols: [] },
      );

      setDrag({
        piece,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        clientX: e.clientX,
        clientY: e.clientY,
        boardCellPx,
      });
    },
    [computeBoardMetrics, grid, phase, projectPointerToAnchor],
  );

  const commitPlacement = useCallback(
    (piece: TrayPiece, anchor: CellCoord) => {
      const result = placeShape(
        grid,
        piece.shape,
        anchor.r,
        anchor.c,
        comboStreak,
      );
      if (!result.valid) {
        soundFX.playInvalid();
        return;
      }

      // Snapshot pre-clear colors for smooth burst animation
      if (result.clearedCells.length > 0) {
        const snapshotGrid = grid.map((row) => [...row]);
        for (const { r, c } of result.placedCells) {
          snapshotGrid[r][c] = piece.shape.color;
        }
        const burst: ClearingCellVisual[] = result.clearedCells.map(
          ({ r, c }) => ({
            r,
            c,
            color: snapshotGrid[r][c] ?? piece.shape.color,
          }),
        );
        setClearingCells(burst);
        if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = window.setTimeout(() => {
          setClearingCells([]);
        }, 330);

        soundFX.playClear(result.linesCleared, result.newComboStreak);
        if (result.linesCleared >= 2 || result.newComboStreak >= 2) {
          voiceFX.triggerCue(
            'combo',
            Math.max(result.linesCleared, result.newComboStreak),
          );
        } else {
          voiceFX.triggerCue('clear');
        }
        setBoardBumpKey((k) => k + 1);

        const toastLabel =
          result.comboLabel ??
          (result.linesCleared === 1 ? `+${result.pointsEarned}` : null);
        if (toastLabel) {
          setComboToast({
            id: Date.now(),
            text: toastLabel,
            color: piece.shape.color,
          });
          if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(() => {
            setComboToast(null);
          }, 960);
        }
      } else {
        soundFX.playPlace();
      }

      const placedSet = new Set(
        result.placedCells.map(({ r, c }) => `${r},${c}`),
      );
      setRecentlyPlacedKeys(placedSet);
      if (placedTimerRef.current) window.clearTimeout(placedTimerRef.current);
      placedTimerRef.current = window.setTimeout(() => {
        setRecentlyPlacedKeys(new Set());
      }, 210);

      const nextScore = score + result.pointsEarned;
      setScore(nextScore);
      setComboStreak(result.newComboStreak);
      setGrid(result.nextGrid);

      if (nextScore > bestScore) {
        setBestScore(nextScore);
        setIsNewBest(true);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(nextScore));
        } catch {
          // ignore
        }
      }

      // Update tray; deal 3 fresh shapes when all 3 are used
      const updatedTray = tray.map((item) =>
        item.instanceId === piece.instanceId ? { ...item, used: true } : item,
      );
      const allUsed = updatedTray.every((item) => item.used);
      const nextTray = allUsed ? generateTray(result.nextGrid) : updatedTray;
      if (allUsed) {
        setDealKey((k) => k + 1);
      }
      setTray(nextTray);

      if (isGameOver(result.nextGrid, nextTray)) {
        const beatBest = nextScore > bestScore || isNewBest;
        window.setTimeout(() => {
          if (beatBest) {
            soundFX.playNewBest();
            voiceFX.triggerCue('new_best');
          } else {
            soundFX.playGameOver();
            voiceFX.triggerCue('game_over');
          }
          setPhase('gameover');
        }, 380);
      }
    },
    [bestScore, comboStreak, grid, isNewBest, score, tray],
  );

  // Global pointer move / up / cancel during active drag
  useEffect(() => {
    if (!drag) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerId !== drag.pointerId) return;
      const anchor = projectPointerToAnchor(
        e.clientX,
        e.clientY,
        drag.pointerType,
        drag.piece,
      );
      setGhostAnchor(anchor);
      setClearPreview(
        anchor
          ? getClearPreview(grid, drag.piece.shape, anchor.r, anchor.c)
          : { rows: [], cols: [] },
      );
      setDrag((prev) =>
        prev
          ? { ...prev, clientX: e.clientX, clientY: e.clientY }
          : null,
      );
    };

    const handlePointerEnd = (e: PointerEvent) => {
      if (e.pointerId !== drag.pointerId) return;
      const finalAnchor = projectPointerToAnchor(
        e.clientX,
        e.clientY,
        drag.pointerType,
        drag.piece,
      );
      setDrag(null);
      setGhostAnchor(null);
      setClearPreview({ rows: [], cols: [] });

      if (finalAnchor) {
        commitPlacement(drag.piece, finalAnchor);
      } else {
        soundFX.playInvalid();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [commitPlacement, drag, grid, projectPointerToAnchor]);

  const activeDragOffsetY = drag?.pointerType === 'touch' ? -56 : 0;

  return (
    <div className="flex h-[100dvh] min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#F4F6FB] text-slate-900 transition-colors duration-200 dark:bg-[#090B14] dark:text-slate-50">
      {phase === 'title' ? (
        <TitleScreen
          bestScore={bestScore}
          isDark={isDark}
          isMuted={isMuted}
          voiceEnabled={voiceEnabled}
          onToggleTheme={toggleTheme}
          onToggleMute={toggleMute}
          onOpenVoice={() => setVoiceModalOpen(true)}
          onStart={startNewGame}
        />
      ) : (
        <main className="mx-auto flex h-full w-full max-w-[460px] flex-col items-center justify-evenly px-4 py-3 sm:max-h-[740px] sm:justify-between sm:py-6">
          {/* Compact top HUD */}
          <header className="flex w-full max-w-[420px] items-center justify-between gap-2">
            <div className="flex items-baseline gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Score
                </div>
                <div
                  data-testid="score-value"
                  className="text-2xl font-extrabold leading-none tracking-tight text-slate-900 tabular-nums dark:text-white sm:text-3xl"
                >
                  {score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Best
                </div>
                <div
                  data-testid="best-score-value"
                  className="text-lg font-bold leading-none tracking-tight text-cyan-600 tabular-nums dark:text-cyan-400 sm:text-xl"
                >
                  {bestScore.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                aria-label="Game voice settings"
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-transform duration-150 active:scale-95 ${
                  voiceEnabled
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/35 dark:bg-cyan-400/10 dark:text-cyan-300'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#11172D] dark:text-slate-200'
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
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-transform duration-150 active:scale-95 dark:border-slate-800 dark:bg-[#11172D] dark:text-slate-200"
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
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-transform duration-150 active:scale-95 dark:border-slate-800 dark:bg-[#11172D] dark:text-slate-200"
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
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={startNewGame}
                aria-label="Restart game"
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 transition-transform duration-150 active:scale-95 dark:border-slate-800 dark:bg-[#11172D] dark:text-slate-100"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>Restart</span>
              </button>
            </div>
          </header>

          {/* 8x8 Neon Grid */}
          <GameBoard
            boardRef={boardRef}
            grid={grid}
            ghostAnchor={ghostAnchor}
            ghostShape={drag?.piece.shape ?? null}
            clearPreview={clearPreview}
            recentlyPlacedKeys={recentlyPlacedKeys}
            clearingCells={clearingCells}
            comboToast={comboToast}
            boardBumpKey={boardBumpKey}
          />

          {/* 3-piece bottom dock */}
          <BlockTray
            tray={tray}
            grid={grid}
            activeDragId={drag?.piece.instanceId ?? null}
            dealKey={dealKey}
            onPiecePointerDown={handlePiecePointerDown}
          />
        </main>
      )}

      {/* Floating dragged piece overlay */}
      {drag && (
        <div
          className="pointer-events-none fixed left-0 top-0 z-50"
          style={{
            transform: `translate3d(${drag.clientX}px, ${
              drag.clientY + activeDragOffsetY
            }px, 0) translate(-50%, -50%) scale(1.03)`,
          }}
        >
          <ShapePreview
            shape={drag.piece.shape}
            cellPx={drag.boardCellPx}
            gapPx={4}
          />
        </div>
      )}

      {phase === 'gameover' && (
        <GameOverModal
          score={score}
          bestScore={bestScore}
          isNewBest={isNewBest}
          onRestart={startNewGame}
          onBackToTitle={() => setPhase('title')}
        />
      )}

      {voiceModalOpen && (
        <VoiceModal
          voiceEnabled={voiceEnabled}
          voiceName={voiceName}
          onToggleVoiceEnabled={toggleVoiceEnabled}
          onSelectVoice={selectVoice}
          onSpeakCustom={(text) => voiceFX.speakText(text, voiceName, true)}
          onClose={() => setVoiceModalOpen(false)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
