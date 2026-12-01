import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRID_SIZE,
  SHAPE_CATALOG,
  canPlaceShape,
  canShapeFitAnywhere,
  createEmptyGrid,
  generateTray,
  getClearPreview,
  isGameOver,
  placeShape,
} from './engine';
import { BlockShape, TrayPiece } from './types';

function getShape(id: string): BlockShape {
  const found = SHAPE_CATALOG.find((s) => s.id === id);
  assert.ok(found, `Missing shape ${id}`);
  return found;
}

test('createEmptyGrid returns 8x8 null matrix', () => {
  const grid = createEmptyGrid();
  assert.equal(grid.length, GRID_SIZE);
  for (const row of grid) {
    assert.equal(row.length, GRID_SIZE);
    assert.ok(row.every((c) => c === null));
  }
});

test('canPlaceShape validates bounds and occupancy', () => {
  const grid = createEmptyGrid();
  const h3 = getShape('h3');

  assert.equal(canPlaceShape(grid, h3, 0, 0), true);
  assert.equal(canPlaceShape(grid, h3, 0, 5), true);
  assert.equal(canPlaceShape(grid, h3, 0, 6), false); // out of bounds
  assert.equal(canPlaceShape(grid, h3, -1, 0), false);

  grid[0][1] = 'cyan';
  assert.equal(canPlaceShape(grid, h3, 0, 0), false); // collision
  assert.equal(canPlaceShape(grid, h3, 1, 0), true);
});

test('placeShape clears full row and awards base + line points', () => {
  const grid = createEmptyGrid();
  for (let c = 0; c < 6; c++) {
    grid[2][c] = 'magenta';
  }
  const h2 = getShape('h2');
  const preview = getClearPreview(grid, h2, 2, 6);
  assert.deepEqual(preview.rows, [2]);
  assert.deepEqual(preview.cols, []);

  const result = placeShape(grid, h2, 2, 6, 0);
  assert.equal(result.valid, true);
  assert.deepEqual(result.clearedRows, [2]);
  assert.deepEqual(result.clearedCols, []);
  assert.equal(result.linesCleared, 1);
  assert.equal(result.newComboStreak, 1);
  assert.equal(result.pointsEarned, 2 + 10);
  assert.ok(result.nextGrid[2].every((cell) => cell === null));
});

test('placeShape clears simultaneous row and column with combo bonus label', () => {
  const grid = createEmptyGrid();
  // Fill row 0 except col 0
  for (let c = 1; c < GRID_SIZE; c++) {
    grid[0][c] = 'cyan';
  }
  // Fill col 0 except row 0
  for (let r = 1; r < GRID_SIZE; r++) {
    grid[r][0] = 'lime';
  }

  const dot = getShape('dot');
  const preview = getClearPreview(grid, dot, 0, 0);
  assert.deepEqual(preview.rows, [0]);
  assert.deepEqual(preview.cols, [0]);

  const result = placeShape(grid, dot, 0, 0, 0);
  assert.equal(result.valid, true);
  assert.equal(result.linesCleared, 2);
  assert.equal(result.comboLabel, 'Combo x2!');
  assert.ok(result.pointsEarned > 20);
  // Both row 0 and col 0 are now empty
  assert.ok(result.nextGrid[0].every((c) => c === null));
  for (let r = 0; r < GRID_SIZE; r++) {
    assert.equal(result.nextGrid[r][0], null);
  }
});

test('consecutive line clears increment combo streak and produce Combo xN! label', () => {
  const grid = createEmptyGrid();
  for (let c = 1; c < GRID_SIZE; c++) {
    grid[4][c] = 'amber';
  }
  const dot = getShape('dot');
  const result = placeShape(grid, dot, 4, 0, 1); // already at streak 1
  assert.equal(result.newComboStreak, 2);
  assert.equal(result.comboLabel, 'Combo x2!');
});

test('isGameOver returns true when remaining tray shapes cannot fit', () => {
  const grid = createEmptyGrid();
  // Fill entire grid in checkerboard except leave isolated 1x1 holes
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if ((r + c) % 2 === 0) {
        grid[r][c] = 'violet';
      }
    }
  }

  const sq2 = getShape('sq2');
  const h2 = getShape('h2');
  assert.equal(canShapeFitAnywhere(grid, sq2), false);
  assert.equal(canShapeFitAnywhere(grid, h2), false);

  const tray: TrayPiece[] = [
    { instanceId: '1', shape: sq2, used: false },
    { instanceId: '2', shape: h2, used: false },
    { instanceId: '3', shape: getShape('dot'), used: true }, // already used
  ];

  assert.equal(isGameOver(grid, tray), true);
});

test('generateTray produces 3 unused pieces with at least one fitting shape when board has space', () => {
  const grid = createEmptyGrid();
  const tray = generateTray(grid);
  assert.equal(tray.length, 3);
  assert.ok(tray.every((p) => !p.used));
  assert.ok(tray.some((p) => canShapeFitAnywhere(grid, p.shape)));
});
