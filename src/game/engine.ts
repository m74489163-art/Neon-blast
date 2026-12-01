import {
  BlockShape,
  BoardGrid,
  CellCoord,
  ClearPreview,
  NeonColorId,
  PlacementResult,
  TrayPiece,
} from './types';

export const GRID_SIZE = 8;

interface ShapeTemplate {
  id: string;
  name: string;
  cells: ReadonlyArray<readonly [number, number]>;
  color: NeonColorId;
  weight: number;
}

const RAW_SHAPES: ShapeTemplate[] = [
  // 1x1 & lines
  { id: 'dot', name: 'Dot', cells: [[0, 0]], color: 'cyan', weight: 3 },
  { id: 'h2', name: 'Bar 2H', cells: [[0, 0], [0, 1]], color: 'lime', weight: 5 },
  { id: 'v2', name: 'Bar 2V', cells: [[0, 0], [1, 0]], color: 'lime', weight: 5 },
  { id: 'h3', name: 'Bar 3H', cells: [[0, 0], [0, 1], [0, 2]], color: 'cyan', weight: 6 },
  { id: 'v3', name: 'Bar 3V', cells: [[0, 0], [1, 0], [2, 0]], color: 'cyan', weight: 6 },
  { id: 'h4', name: 'Bar 4H', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], color: 'violet', weight: 4 },
  { id: 'v4', name: 'Bar 4V', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: 'violet', weight: 4 },
  { id: 'h5', name: 'Bar 5H', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], color: 'magenta', weight: 2 },
  { id: 'v5', name: 'Bar 5V', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], color: 'magenta', weight: 2 },

  // Squares
  { id: 'sq2', name: 'Square 2x2', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: 'amber', weight: 7 },
  {
    id: 'sq3',
    name: 'Square 3x3',
    cells: [
      [0, 0], [0, 1], [0, 2],
      [1, 0], [1, 1], [1, 2],
      [2, 0], [2, 1], [2, 2],
    ],
    color: 'orange',
    weight: 2,
  },

  // Rectangles 2x3 & 3x2
  {
    id: 'rect2x3',
    name: 'Rect 2x3',
    cells: [
      [0, 0], [0, 1], [0, 2],
      [1, 0], [1, 1], [1, 2],
    ],
    color: 'violet',
    weight: 2,
  },
  {
    id: 'rect3x2',
    name: 'Rect 3x2',
    cells: [
      [0, 0], [0, 1],
      [1, 0], [1, 1],
      [2, 0], [2, 1],
    ],
    color: 'violet',
    weight: 2,
  },

  // Small L-corners (3 cells)
  { id: 'c3_tl', name: 'Corner TL', cells: [[0, 0], [0, 1], [1, 0]], color: 'magenta', weight: 5 },
  { id: 'c3_tr', name: 'Corner TR', cells: [[0, 0], [0, 1], [1, 1]], color: 'magenta', weight: 5 },
  { id: 'c3_bl', name: 'Corner BL', cells: [[0, 0], [1, 0], [1, 1]], color: 'magenta', weight: 5 },
  { id: 'c3_br', name: 'Corner BR', cells: [[0, 1], [1, 0], [1, 1]], color: 'magenta', weight: 5 },

  // Big L-corners (5 cells, 3x3 span)
  {
    id: 'l5_tl',
    name: 'Big L TL',
    cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
    color: 'orange',
    weight: 2,
  },
  {
    id: 'l5_tr',
    name: 'Big L TR',
    cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    color: 'orange',
    weight: 2,
  },
  {
    id: 'l5_bl',
    name: 'Big L BL',
    cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
    color: 'orange',
    weight: 2,
  },
  {
    id: 'l5_br',
    name: 'Big L BR',
    cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]],
    color: 'orange',
    weight: 2,
  },

  // Tetromino L & J
  { id: 'l4_a', name: 'L A', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: 'cyan', weight: 4 },
  { id: 'l4_b', name: 'L B', cells: [[0, 1], [1, 1], [2, 0], [2, 1]], color: 'cyan', weight: 4 },
  { id: 'l4_c', name: 'L C', cells: [[0, 0], [0, 1], [0, 2], [1, 0]], color: 'amber', weight: 4 },
  { id: 'l4_d', name: 'L D', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], color: 'amber', weight: 4 },

  // T-shapes
  { id: 't_up', name: 'T Up', cells: [[0, 1], [1, 0], [1, 1], [1, 2]], color: 'violet', weight: 4 },
  { id: 't_dn', name: 'T Down', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], color: 'violet', weight: 4 },
  { id: 't_lf', name: 'T Left', cells: [[0, 1], [1, 0], [1, 1], [2, 1]], color: 'lime', weight: 3 },
  { id: 't_rt', name: 'T Right', cells: [[0, 0], [1, 0], [1, 1], [2, 0]], color: 'lime', weight: 3 },

  // Z & S shapes
  { id: 'z_h', name: 'Z Horiz', cells: [[0, 0], [0, 1], [1, 1], [1, 2]], color: 'orange', weight: 3 },
  { id: 's_h', name: 'S Horiz', cells: [[0, 1], [0, 2], [1, 0], [1, 1]], color: 'lime', weight: 3 },
  { id: 'z_v', name: 'Z Vert', cells: [[0, 1], [1, 0], [1, 1], [2, 0]], color: 'orange', weight: 3 },
  { id: 's_v', name: 'S Vert', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], color: 'lime', weight: 3 },
];

export const SHAPE_CATALOG: ReadonlyArray<BlockShape> = RAW_SHAPES.map((raw) => {
  let maxR = 0;
  let maxC = 0;
  for (const [r, c] of raw.cells) {
    if (r > maxR) maxR = r;
    if (c > maxC) maxC = c;
  }
  return {
    id: raw.id,
    name: raw.name,
    cells: raw.cells,
    rows: maxR + 1,
    cols: maxC + 1,
    color: raw.color,
  };
});

const TOTAL_WEIGHT = RAW_SHAPES.reduce((sum, s) => sum + s.weight, 0);

export function createEmptyGrid(): BoardGrid {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => null),
  );
}

export function cloneGrid(grid: BoardGrid): BoardGrid {
  return grid.map((row) => [...row]);
}

/** Decorative board pattern for the interactive title backdrop */
export function createTitleShowcaseGrid(): BoardGrid {
  const g = createEmptyGrid();
  const pattern: Array<[number, number, NeonColorId]> = [
    [1, 1, 'cyan'], [1, 2, 'cyan'], [1, 3, 'cyan'],
    [2, 1, 'cyan'],
    [2, 5, 'magenta'], [2, 6, 'magenta'],
    [3, 5, 'magenta'], [3, 6, 'magenta'],
    [4, 2, 'lime'], [4, 3, 'lime'], [5, 3, 'lime'], [5, 4, 'lime'],
    [5, 1, 'amber'], [6, 1, 'amber'], [6, 2, 'amber'],
    [6, 5, 'violet'], [6, 6, 'violet'], [5, 6, 'violet'],
  ];
  for (const [r, c, color] of pattern) {
    g[r][c] = color;
  }
  return g;
}

export function pickWeightedShape(rng: () => number = Math.random): BlockShape {
  let roll = rng() * TOTAL_WEIGHT;
  for (let i = 0; i < RAW_SHAPES.length; i++) {
    roll -= RAW_SHAPES[i].weight;
    if (roll <= 0) {
      return SHAPE_CATALOG[i];
    }
  }
  return SHAPE_CATALOG[0];
}

let pieceCounter = 0;

export function generateTray(
  grid?: BoardGrid,
  rng: () => number = Math.random,
): TrayPiece[] {
  const shapes: BlockShape[] = [
    pickWeightedShape(rng),
    pickWeightedShape(rng),
    pickWeightedShape(rng),
  ];

  // Ensure at least one shape fits the current grid when generating a fresh tray
  // so a deal isn't immediately dead on arrival if any space exists.
  if (grid && !shapes.some((shape) => canShapeFitAnywhere(grid, shape))) {
    const fitting = SHAPE_CATALOG.filter((s) => canShapeFitAnywhere(grid, s));
    if (fitting.length > 0) {
      const idx = Math.floor(rng() * fitting.length);
      shapes[0] = fitting[idx];
    }
  }

  return shapes.map((shape) => {
    pieceCounter += 1;
    return {
      instanceId: `piece_${pieceCounter}_${shape.id}`,
      shape,
      used: false,
    };
  });
}

export function canPlaceShape(
  grid: BoardGrid,
  shape: BlockShape,
  anchorRow: number,
  anchorCol: number,
): boolean {
  for (const [dr, dc] of shape.cells) {
    const r = anchorRow + dr;
    const c = anchorCol + dc;
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) {
      return false;
    }
    if (grid[r][c] !== null) {
      return false;
    }
  }
  return true;
}

export function canShapeFitAnywhere(grid: BoardGrid, shape: BlockShape): boolean {
  const maxRow = GRID_SIZE - shape.rows;
  const maxCol = GRID_SIZE - shape.cols;
  for (let r = 0; r <= maxRow; r++) {
    for (let c = 0; c <= maxCol; c++) {
      if (canPlaceShape(grid, shape, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function isGameOver(grid: BoardGrid, tray: ReadonlyArray<TrayPiece>): boolean {
  const remaining = tray.filter((p) => !p.used);
  if (remaining.length === 0) return false;
  return !remaining.some((p) => canShapeFitAnywhere(grid, p.shape));
}

export function getClearPreview(
  grid: BoardGrid,
  shape: BlockShape,
  anchorRow: number,
  anchorCol: number,
): ClearPreview {
  if (!canPlaceShape(grid, shape, anchorRow, anchorCol)) {
    return { rows: [], cols: [] };
  }

  const simulated = cloneGrid(grid);
  for (const [dr, dc] of shape.cells) {
    simulated[anchorRow + dr][anchorCol + dc] = shape.color;
  }

  const rows: number[] = [];
  const cols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (simulated[r].every((cell) => cell !== null)) {
      rows.push(r);
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (simulated[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) cols.push(c);
  }

  return { rows, cols };
}

export function placeShape(
  grid: BoardGrid,
  shape: BlockShape,
  anchorRow: number,
  anchorCol: number,
  currentComboStreak: number,
): PlacementResult {
  if (!canPlaceShape(grid, shape, anchorRow, anchorCol)) {
    return {
      valid: false,
      nextGrid: grid,
      placedCells: [],
      clearedRows: [],
      clearedCols: [],
      clearedCells: [],
      pointsEarned: 0,
      linesCleared: 0,
      newComboStreak: currentComboStreak,
      comboMultiplier: 1,
      comboLabel: null,
    };
  }

  const nextGrid = cloneGrid(grid);
  const placedCells: CellCoord[] = [];

  for (const [dr, dc] of shape.cells) {
    const r = anchorRow + dr;
    const c = anchorCol + dc;
    nextGrid[r][c] = shape.color;
    placedCells.push({ r, c });
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    if (nextGrid[r].every((cell) => cell !== null)) {
      clearedRows.push(r);
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let full = true;
    for (let r = 0; r < GRID_SIZE; r++) {
      if (nextGrid[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) colsPush(clearedCols, c);
  }

  const linesCleared = clearedRows.length + clearedCols.length;
  const clearedSet = new Set<string>();
  const clearedCells: CellCoord[] = [];

  for (const r of clearedRows) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push({ r, c });
      }
      nextGrid[r][c] = null;
    }
  }

  for (const c of clearedCols) {
    for (let r = 0; r < GRID_SIZE; r++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push({ r, c });
      }
      nextGrid[r][c] = null;
    }
  }

  // Scoring:
  // - 1 point per placed cell
  // - 10 base points per cleared line, scaled by multi-line bonus and combo streak
  const placementPoints = placedCells.length;
  let clearPoints = 0;
  let newComboStreak = 0;
  let comboMultiplier = 1;
  let comboLabel: string | null = null;

  if (linesCleared > 0) {
    newComboStreak = currentComboStreak + 1;
    // Multi-line clear in a single move gives extra multiplier
    const multiLineFactor = linesCleared === 1 ? 1 : linesCleared;
    const streakFactor = newComboStreak;
    comboMultiplier = Math.max(multiLineFactor, streakFactor);
    clearPoints = linesCleared * 10 * multiLineFactor + (newComboStreak - 1) * 15 * linesCleared;

    if (linesCleared >= 2 && newComboStreak >= 2) {
      comboLabel = `Combo x${newComboStreak + linesCleared - 1}!`;
    } else if (linesCleared >= 2) {
      comboLabel = `Combo x${linesCleared}!`;
    } else if (newComboStreak >= 2) {
      comboLabel = `Combo x${newComboStreak}!`;
    }
  }

  return {
    valid: true,
    nextGrid,
    placedCells,
    clearedRows,
    clearedCols,
    clearedCells,
    pointsEarned: placementPoints + clearPoints,
    linesCleared,
    newComboStreak,
    comboMultiplier,
    comboLabel,
  };
}

function colsPush(arr: number[], value: number) {
  arr.push(value);
}
