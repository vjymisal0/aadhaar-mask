import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import * as pkg from '../src/index';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

describe('README', () => {
  it('should show the real result of each one-line example', () => {
    const examples = [...readme.matchAll(/^(?:const \w+ = )?(\w+\((?:['"]|num\b).*?\)); *\n?\/\/ (?:=> )?(.+)$/gm)];
    expect(examples.length).toBeGreaterThan(18);
    for (const [, code, shown] of examples) {
      const actual = new Function('num', ...Object.keys(pkg), `return ${code}`)('999999990019', ...Object.values(pkg));
      const expected = new Function(`return (${shown!.replace(/ \([^)]*\)$/, '')})`)();
      expect(actual, code).toEqual(expected);
    }
  });

  it('should only show UIDAI test numbers as valid Aadhaar numbers', () => {
    const numbers = readme.match(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g) ?? [];
    const valid = numbers.map(pkg.unformatAadhaar).filter(pkg.isValidAadhaar);
    expect(new Set(valid)).toEqual(new Set(['999999990019']));
  });
});
