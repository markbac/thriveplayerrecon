import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as rc from '../src/reconcile_core';

describe('version', () => {
  it('is the same in package.json and the app (the release tag is checked against package.json)', () => {
    const pkg = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'));
    expect(rc.VERSION).toBe(pkg.version);
  });
});
