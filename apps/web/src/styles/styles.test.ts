// @vitest-environment node
/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Read from disk: Vitest does not return raw CSS for ?raw imports.
const dir = new URL('./', import.meta.url);
const read = (name: string) => readFileSync(new URL(name, dir), 'utf8');
const css = readdirSync(dir)
  .filter((name) => name.endsWith('.css'))
  .map(read)
  .join('\n');
const tokens = read('tokens.css');

describe('design tokens (DESIGN section 3)', () => {
  it.each([
    ['bg', '#000000'],
    ['surface', '#0a0a0a'],
    ['surface-2', '#141414'],
    ['border', '#1f1f1f'],
    ['border-strong', '#2e2e2e'],
    ['text', '#ededed'],
    ['text-2', '#a1a1a1'],
    ['muted', '#808080'],
    ['accent', '#39d353'],
    ['danger', '#ff4d4f'],
    ['warn', '#f5a524'],
    ['pause', '#e0a000'],
    ['heat-0', '#161b22'],
    ['heat-1', '#0e4429'],
    ['heat-2', '#006d32'],
    ['heat-3', '#26a641'],
    ['heat-4', '#39d353'],
  ])('defines color %s as %s', (name, value) => {
    expect(tokens).toContain(`--color-${name}: ${value};`);
  });

  it('defines the motion tokens', () => {
    expect(tokens).toContain('--t-fast: 120ms');
    expect(tokens).toContain('--t-base: 220ms');
    expect(tokens).toContain('--t-slow: 600ms');
    expect(tokens).toContain('cubic-bezier(0.2, 0.8, 0.2, 1)');
  });

  it('removes motion when the user prefers reduced motion', () => {
    expect(tokens).toMatch(/prefers-reduced-motion: reduce[\s\S]*--t-slow: 0ms/);
  });

  it('never removes the focus outline and has no shadows', () => {
    expect(css).not.toMatch(/outline:\s*(none|0)\b/);
    expect(css).toMatch(/:focus-visible\s*{[^}]*outline:\s*2px solid var\(--color-accent\)/);
    expect(css).not.toMatch(/(?<!-)box-shadow\s*:\s*(?!none)/);
  });

  it('serves fonts from the package, never from a URL', () => {
    expect(css).not.toMatch(/url\(\s*['"]?https?:/);
  });
});

describe('typography', () => {
  it('uses Geist only, from the geist package', () => {
    expect(tokens).toContain("--font-sans: 'Geist'");
    expect(css).toMatch(/font-family:\s*'Geist'/);
    expect(css).toContain('node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2');
    expect(css).not.toMatch(/Inter|JetBrains|monospace/);
    expect(css).not.toMatch(/--font-mono/);
  });

  it('has one timer size and a tabular numbers utility', () => {
    expect(tokens).toContain('--text-timer:');
    expect(tokens).not.toContain('--text-timer-home');
    expect(css).toMatch(/@utility tabular\s*{[^}]*font-variant-numeric:\s*tabular-nums/);
  });
});

describe('timer size and contrast', () => {
  it('scales with the screen, thin and tight', () => {
    expect(tokens).toContain('--text-timer: clamp(96px, 22vw, 360px);');
    expect(tokens).toContain('--text-timer--font-weight: 200;');
    expect(tokens).toContain('--text-timer--letter-spacing: -0.03em;');
  });

  // WCAG relative luminance contrast against the black background (DESIGN section 3).
  const channel = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return (
      0.2126 * channel((n >> 16) & 255) +
      0.7152 * channel((n >> 8) & 255) +
      0.0722 * channel(n & 255)
    );
  };
  const contrastOnBlack = (hex: string) => (luminance(hex) + 0.05) / 0.05;
  const color = (name: string) => tokens.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1];

  it.each(['text', 'text-2', 'muted', 'accent', 'danger', 'warn', 'pause'])(
    'text color %s has at least 4.5:1 contrast on black',
    (name) => {
      const hex = color(name);
      expect(hex).toBeDefined();
      expect(contrastOnBlack(hex ?? '#000000')).toBeGreaterThanOrEqual(4.5);
    },
  );
});
