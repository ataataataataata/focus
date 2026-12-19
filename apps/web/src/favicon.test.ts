import { describe, expect, it } from 'vitest';
import { drawFavicon, type CanvasLike } from './favicon';

function fakeCanvas() {
  const calls: string[] = [];
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    clearRect: () => calls.push('clear'),
    beginPath: () => calls.push('begin'),
    arc: (_x: number, _y: number, r: number) => calls.push(`arc ${r}`),
    fill: () => calls.push('fill'),
    stroke: () => calls.push('stroke'),
  };
  const canvas: CanvasLike = {
    width: 0,
    height: 0,
    getContext: () => ctx,
    toDataURL: () => 'data:image/png;base64,x',
  };
  return { canvas, ctx, calls };
}

const colors = { muted: '#808080', accent: '#39d353', pause: '#e0a000' };

describe('drawFavicon', () => {
  it('draws a gray ring when idle', () => {
    const { canvas, ctx, calls } = fakeCanvas();
    expect(drawFavicon('idle', colors, canvas)).toBe('data:image/png;base64,x');
    expect([canvas.width, canvas.height]).toEqual([32, 32]);
    expect(ctx.strokeStyle).toBe('#808080');
    expect(calls).toContain('stroke');
    expect(calls).not.toContain('fill');
  });

  it('draws a filled green circle while focusing', () => {
    const { canvas, ctx, calls } = fakeCanvas();
    drawFavicon('focus', colors, canvas);
    expect(ctx.fillStyle).toBe('#39d353');
    expect(calls).toContain('fill');
    expect(calls).not.toContain('stroke');
  });

  it('draws a filled yellow circle while paused', () => {
    const { canvas, ctx, calls } = fakeCanvas();
    drawFavicon('paused', colors, canvas);
    expect(ctx.fillStyle).toBe('#e0a000');
    expect(calls).toContain('fill');
    expect(calls).not.toContain('stroke');
  });

  it('returns nothing when the canvas has no 2d context', () => {
    const canvas: CanvasLike = { width: 0, height: 0, getContext: () => null, toDataURL: () => '' };
    expect(drawFavicon('idle', colors, canvas)).toBeUndefined();
  });
});
