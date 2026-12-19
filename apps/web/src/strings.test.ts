import { describe, expect, it } from 'vitest';
import { strings } from './strings';

function collect(value: unknown, path: string, out: Array<[string, string]>): void {
  if (typeof value === 'string') out.push([path, value]);
  else if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) collect(child, `${path}.${key}`, out);
  }
}

describe('strings', () => {
  it('has no empty texts', () => {
    const all: Array<[string, string]> = [];
    collect(strings, 'strings', all);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(([, text]) => text.trim() === '')).toEqual([]);
  });

  it('uses sentence case (no ALL CAPS labels, JSON excepted)', () => {
    const all: Array<[string, string]> = [];
    collect(strings, 'strings', all);
    const shouting = all.filter(([, text]) => /\b(?!JSON\b)[A-Z]{4,}\b/.test(text));
    expect(shouting).toEqual([]);
  });
});
