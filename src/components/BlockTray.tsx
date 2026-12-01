import React from 'react';
import { NEON_PALETTE } from '../game/colors';
import { canShapeFitAnywhere } from '../game/engine';
import { BlockShape, BoardGrid, TrayPiece } from '../game/types';

interface ShapePreviewProps {
  shape: BlockShape;
  cellPx: number;
  gapPx?: number;
}

export const ShapePreview: React.FC<ShapePreviewProps> = ({
  shape,
  cellPx,
  gapPx = 3,
}) => {
  const swatch = NEON_PALETTE[shape.color];
  const width = shape.cols * cellPx + Math.max(0, shape.cols - 1) * gapPx;
  const height = shape.rows * cellPx + Math.max(0, shape.rows - 1) * gapPx;

  return (
    <div
      className="relative shrink-0"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {shape.cells.map(([r, c], idx) => (
        <div
          key={idx}
          className={`absolute rounded-[5px] ${swatch.bgClass} ${swatch.glowClass}`}
          style={{
            width: `${cellPx}px`,
            height: `${cellPx}px`,
            left: `${c * (cellPx + gapPx)}px`,
            top: `${r * (cellPx + gapPx)}px`,
          }}
        />
      ))}
    </div>
  );
};

interface BlockTrayProps {
  tray: TrayPiece[];
  grid: BoardGrid;
  activeDragId: string | null;
  dealKey: number;
  onPiecePointerDown: (
    piece: TrayPiece,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => void;
}

export const BlockTray: React.FC<BlockTrayProps> = ({
  tray,
  grid,
  activeDragId,
  dealKey,
  onPiecePointerDown,
}) => {
  return (
    <div
      data-testid="block-tray"
      className="mx-auto grid w-full max-w-[420px] grid-cols-3 gap-2 sm:gap-3"
    >
      {tray.map((piece, idx) => {
        const isDragging = activeDragId === piece.instanceId;
        const canFit = !piece.used && canShapeFitAnywhere(grid, piece.shape);
        const maxDim = Math.max(piece.shape.rows, piece.shape.cols);
        const cellPx = maxDim >= 5 ? 12 : maxDim === 4 ? 14 : maxDim === 3 ? 17 : 20;

        return (
          <div
            key={`${dealKey}-${piece.instanceId}`}
            style={{ animationDelay: `${idx * 45}ms` }}
            className={`animate-tray-in flex h-[90px] items-center justify-center rounded-2xl border border-slate-200/90 bg-white/80 transition-opacity duration-150 dark:border-slate-800/90 dark:bg-[#101528]/85 sm:h-[100px] ${
              piece.used ? 'opacity-45' : 'opacity-100'
            }`}
          >
            {!piece.used && (
              <button
                type="button"
                data-testid={`tray-piece-${idx}`}
                data-shape-id={piece.shape.id}
                aria-label={`Drag ${piece.shape.name} block`}
                onPointerDown={(e) => onPiecePointerDown(piece, e)}
                style={{ touchAction: 'none' }}
                className={`flex h-full w-full cursor-grab items-center justify-center rounded-2xl transition-opacity duration-150 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                  isDragging
                    ? 'opacity-15'
                    : canFit
                      ? 'opacity-100'
                      : 'opacity-40'
                }`}
              >
                <ShapePreview shape={piece.shape} cellPx={cellPx} gapPx={2.5} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
