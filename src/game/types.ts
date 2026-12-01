export type GamePhase = 'title' | 'playing' | 'gameover';

export type NeonColorId =
  | 'cyan'
  | 'magenta'
  | 'lime'
  | 'amber'
  | 'violet'
  | 'orange';

export interface CellCoord {
  r: number;
  c: number;
}

export interface BlockShape {
  id: string;
  name: string;
  /** Relative [row, col] offsets starting from (0, 0) top-left bounding box */
  cells: ReadonlyArray<readonly [number, number]>;
  rows: number;
  cols: number;
  color: NeonColorId;
}

export interface TrayPiece {
  instanceId: string;
  shape: BlockShape;
  used: boolean;
}

export type GridCell = NeonColorId | null;
export type BoardGrid = GridCell[][];

export interface ClearPreview {
  rows: number[];
  cols: number[];
}

export interface PlacementResult {
  valid: boolean;
  nextGrid: BoardGrid;
  placedCells: CellCoord[];
  clearedRows: number[];
  clearedCols: number[];
  clearedCells: CellCoord[];
  pointsEarned: number;
  linesCleared: number;
  newComboStreak: number;
  comboMultiplier: number;
  comboLabel: string | null;
}
