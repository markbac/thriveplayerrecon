import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as rc from '../src/reconcile_core';

describe('version', () => {
  it('is the same in package.json and the app (the release tag is checked against package.json)', () => {
    const pkg = JSON.parse(readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'));
    expect(rc.VERSION).toBe(pkg.version);
  });

  it("gives the UI kit's About a date, Help and more about the app", () => {
    const html = readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
    expect(html).toContain('<meta name="nt-app-date" content="" />');
    expect(html).toContain('<meta name="nt-app-help" content="#nav-help-quick" />');
    expect(html).toContain('<template id="nt-about-more">');
    expect(rc.BUILD_DATE === '' || /^\d{4}-\d{2}-\d{2}$/.test(rc.BUILD_DATE)).toBe(true);
  });
});
