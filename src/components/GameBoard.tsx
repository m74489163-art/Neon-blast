import React from 'react';
import { NEON_PALETTE } from '../game/colors';
import { GRID_SIZE } from '../game/engine';
import {
  BlockShape,
  BoardGrid,
  CellCoord,
  ClearPreview,
  NeonColorId,
} from '../game/types';

export interface ClearingCellVisual {
  r: number;
  c: number;
  color: NeonColorId;
}

export interface ComboToast {
  id: number;
  text: string;
  color: NeonColorId;
}

interface GameBoardProps {
  boardRef: React.RefObject<HTMLDivElement | null>;
  grid: BoardGrid;
  ghostAnchor: CellCoord | null;
  ghostShape: BlockShape | null;
  clearPreview: ClearPreview;
  recentlyPlacedKeys: Set<string>;
  clearingCells: ClearingCellVisual[];
  comboToast: ComboToast | null;
  boardBumpKey: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  boardRef,
  grid,
  ghostAnchor,
  ghostShape,
  clearPreview,
  recentlyPlacedKeys,
  clearingCells,
  comboToast,
  boardBumpKey,
}) => {
  const ghostMap = new Set<string>();
  if (ghostAnchor && ghostShape) {
    for (const [dr, dc] of ghostShape.cells) {
      ghostMap.add(`${ghostAnchor.r + dr},${ghostAnchor.c + dc}`);
    }
  }

  const clearingMap = new Map<string, NeonColorId>();
  for (const item of clearingCells) {
    clearingMap.set(`${item.r},${item.c}`, item.color);
  }

  const previewRowSet = new Set(clearPreview.rows);
  const previewColSet = new Set(clearPreview.cols);
  const activeGhostColor = ghostShape?.color ?? 'cyan';

  return (
    <div className="relative flex items-center justify-center">
      <div
        ref={boardRef}
        key={boardBumpKey > 0 ? 'board-active' : 'board-init'}
        data-testid="game-board"
        className={`relative aspect-square w-[min(92vw,55dvh,424px)] rounded-2xl border border-slate-300/90 bg-slate-200/95 p-2 shadow-sm dark:border-slate-800 dark:bg-[#101528] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] ${
          boardBumpKey > 0 ? 'animate-board-bump' : ''
        }`}
      >
        <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-1">
          {Array.from({ length: GRID_SIZE }, (_, r) =>
            Array.from({ length: GRID_SIZE }, (_, c) => {
              const key = `${r},${c}`;
              const cellColor = grid[r][c];
              const isGhost = ghostMap.has(key);
              const clearingColor = clearingMap.get(key);
              const isInClearPreview =
                previewRowSet.has(r) || previewColSet.has(c);
              const isNewlyPlaced = recentlyPlacedKeys.has(key);

              let cellClass =
                'bg-white/90 border border-slate-300/60 dark:bg-[#18203A] dark:border-slate-800/80';

              if (cellColor) {
                const swatch = NEON_PALETTE[cellColor];
                cellClass = `${swatch.bgClass} ${swatch.glowClass} ${
                  isInClearPreview ? NEON_PALETTE[activeGhostColor].telegraphClass : ''
                } ${isNewlyPlaced ? 'animate-block-place' : ''}`;
              } else if (isGhost && ghostShape) {
                const swatch = NEON_PALETTE[ghostShape.color];
                cellClass = `${swatch.ghostClass}`;
              } else if (isInClearPreview) {
                cellClass = `${NEON_PALETTE[activeGhostColor].ghostClass} opacity-75`;
              }

              return (
                <div
                  key={key}
                  data-cell={`${r}-${c}`}
                  data-filled={cellColor ? '1' : '0'}
                  className={`relative h-full w-full rounded-[7px] transition-colors duration-75 ${cellClass}`}
                >
                  {clearingColor && (
                    <div
                      className={`pointer-events-none absolute inset-0 rounded-[7px] ${NEON_PALETTE[clearingColor].bgClass} ${NEON_PALETTE[clearingColor].glowClass} animate-cell-clear`}
                    />
                  )}
                </div>
              );
            }),
          )}
        </div>

        {/* Floating combo callout */}
        {comboToast && (
          <div
            key={comboToast.id}
            data-testid="combo-toast"
            className="animate-combo-float pointer-events-none absolute left-1/2 top-1/2 z-20 whitespace-nowrap rounded-xl border border-white/25 bg-slate-900/90 px-4 py-1.5 text-xl font-extrabold tracking-tight text-white shadow-lg dark:bg-slate-950/92 sm:text-2xl"
            style={{
              color: NEON_PALETTE[comboToast.color].hex,
              textShadow: `0 0 14px ${NEON_PALETTE[comboToast.color].hex}88`,
            }}
          >
            {comboToast.text}
          </div>
        )}
      </div>
    </div>
  );
};
