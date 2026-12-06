import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { JSDOM } from 'jsdom';
import { ThemeService } from '../theme.service';

// The service checks for document itself, so this file runs in node and adds a DOM per test.
const globals = globalThis as unknown as Record<string, unknown>;
const installDom = (): Document => {
  const { window } = new JSDOM('<!doctype html><html><head></head><body></body></html>');
  globals.document = window.document;
  globals.HTMLStyleElement = window.HTMLStyleElement;
  return window.document;
};
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('ThemeService.setAccentColor', () => {
  let dom: Document;

  beforeEach(() => {
    dom = installDom();
  });

  afterEach(() => {
    delete globals.document;
    delete globals.HTMLStyleElement;
  });

  it('adds a style element with light and dark rules', () => {
    const result = new ThemeService().setAccentColor('#7DBE5E');

    const style = dom.getElementById('kk-garden-accent-theme');
    expect(result).toEqual({ success: true, data: { applied: true } });
    expect(style?.parentElement).toBe(dom.head);
    expect(style?.textContent).toMatch(/^:root \{\n {2}--chart-1: oklch\(/);
    expect(style?.textContent).toContain('\n}\n\n.dark {\n');
  });

  it('reuses the same style element on later calls', () => {
    const service = new ThemeService();

    service.setAccentColor('#7DBE5E');
    const first = dom.getElementById('kk-garden-accent-theme')?.textContent;
    service.setAccentColor('#3366CC');

    expect(dom.querySelectorAll('#kk-garden-accent-theme')).toHaveLength(1);
    expect(dom.getElementById('kk-garden-accent-theme')?.textContent).not.toBe(first);
  });

  it('refuses a bad color and leaves the page alone', () => {
    const result = new ThemeService().setAccentColor('green');

    expect(messageOf(result)).toBe('Accent color must be a 3- or 6-digit hex value.');
    expect(dom.getElementById('kk-garden-accent-theme')).toBeNull();
  });

  it('fails when another kind of element already has the id', () => {
    const div = dom.createElement('div');
    div.id = 'kk-garden-accent-theme';
    dom.body.append(div);

    expect(messageOf(new ThemeService().setAccentColor('#7DBE5E'))).toBe(
      'The "kk-garden-accent-theme" element must be a style element.',
    );
  });

  it('fails outside the browser', () => {
    delete globals.document;

    expect(messageOf(new ThemeService().setAccentColor('#7DBE5E'))).toBe(
      'Accent themes can only be applied in a browser environment.',
    );
  });
});
