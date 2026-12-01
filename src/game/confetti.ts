import { NEON_PALETTE } from './colors';
import { NeonColorId } from './types';

export interface ConfettiParticle {
  id: number;
  color: string;
  shape: 'rect' | 'square' | 'ribbon';
  originXPercent: number;
  originYPercent: number;
  txPx: number;
  peakYPx: number;
  endYPx: number;
  rx: number;
  ry: number;
  rzDeg: number;
  delayMs: number;
  durationMs: number;
}

const CONFETTI_COLOR_IDS: ReadonlyArray<NeonColorId> = [
  'cyan',
  'magenta',
  'lime',
  'amber',
  'violet',
  'orange',
];

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function generateConfettiParticles(count = 44): ConfettiParticle[] {
  const particles: ConfettiParticle[] = [];
  const shapes: ConfettiParticle['shape'][] = ['rect', 'square', 'ribbon'];

  for (let i = 0; i < count; i++) {
    const u1 = seededUnit(i * 7 + 1);
    const u2 = seededUnit(i * 7 + 2);
    const u3 = seededUnit(i * 7 + 3);
    const u4 = seededUnit(i * 7 + 4);
    const u5 = seededUnit(i * 7 + 5);
    const u6 = seededUnit(i * 7 + 6);

    const angle = (u1 - 0.5) * Math.PI * 1.2; // fan left-to-right
    const speed = 120 + u2 * 210;
    const txPx = Math.round(Math.sin(angle) * speed);
    const peakYPx = Math.round(-(110 + u3 * 180));
    const endYPx = Math.round(280 + u4 * 260);

    const colorId = CONFETTI_COLOR_IDS[i % CONFETTI_COLOR_IDS.length];
    const shape = shapes[i % shapes.length];

    particles.push({
      id: i,
      color: NEON_PALETTE[colorId].hex,
      shape,
      originXPercent: 50 + (u5 - 0.5) * 18,
      originYPercent: 38 + (u6 - 0.5) * 8,
      txPx,
      peakYPx,
      endYPx,
      rx: Number((u2 * 2 - 1).toFixed(2)),
      ry: Number((u3 * 2 - 1).toFixed(2)),
      rzDeg: Math.round((u4 > 0.5 ? 1 : -1) * (360 + u5 * 520)),
      delayMs: Math.round(u6 * 240),
      durationMs: Math.round(1850 + u1 * 850),
    });
  }

  return particles;
}
