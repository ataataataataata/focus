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
