export type FaviconKind = 'idle' | 'focus' | 'paused';

export interface FaviconColors {
  muted: string;
  accent: string;
  pause: string;
}

/** The small part of a canvas we use, so tests can pass a fake one. */
export interface CanvasLike {
  width: number;
  height: number;
  getContext(type: '2d'): CanvasContext | null;
  toDataURL(): string;
}

export type CanvasContext = Pick<
  CanvasRenderingContext2D,
  'clearRect' | 'beginPath' | 'arc' | 'fill' | 'stroke' | 'fillStyle' | 'strokeStyle' | 'lineWidth'
>;

const SIZE = 32;

/** Idle: gray ring. Focus: filled green circle. Paused: filled yellow circle (DESIGN section 6). */
export function drawFavicon(
  kind: FaviconKind,
  colors: FaviconColors,
  canvas: CanvasLike,
): string | undefined {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.beginPath();
  if (kind !== 'idle') {
    ctx.fillStyle = kind === 'focus' ? colors.accent : colors.pause;
    ctx.arc(SIZE / 2, SIZE / 2, 13, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = colors.muted;
    ctx.lineWidth = 4;
    ctx.arc(SIZE / 2, SIZE / 2, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  return canvas.toDataURL();
}
