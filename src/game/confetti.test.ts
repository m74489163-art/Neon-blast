import test from 'node:test';
import assert from 'node:assert/strict';
import { generateConfettiParticles } from './confetti';

test('generateConfettiParticles produces deterministic bounded particles', () => {
  const first = generateConfettiParticles(40);
  const second = generateConfettiParticles(40);

  assert.equal(first.length, 40);
  assert.deepEqual(first, second);

  for (const p of first) {
    assert.ok(p.color.startsWith('#'));
    assert.ok(p.peakYPx < 0, 'peakY should arc upward');
    assert.ok(p.endYPx > 0, 'endY should fall downward');
    assert.ok(p.durationMs >= 1850 && p.durationMs <= 2700);
    assert.ok(p.delayMs >= 0 && p.delayMs <= 240);
  }
});
