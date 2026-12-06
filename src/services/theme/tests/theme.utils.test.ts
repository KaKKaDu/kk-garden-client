import { describe, expect, it } from '@jest/globals';
import { DEFAULT_PROFILE_ACCENT_HEX } from '@kk-garden/shared/constants';
import { themeColorNames } from '../theme.types';
import { createAccentThemePalette } from '../theme.utils';

const palette = (hex: string) => {
  const result = createAccentThemePalette(hex);
  if (!result.success || !result.data) throw new Error('palette failed');
  return result.data;
};
const parts = (oklch: string): number[] =>
  oklch.replace('oklch(', '').replace(')', '').split(' ').map(Number);

describe('createAccentThemePalette', () => {
  it('fills every theme color for light and dark', () => {
    const { light, dark } = palette(DEFAULT_PROFILE_ACCENT_HEX);

    expect(Object.keys(light).sort()).toEqual([...themeColorNames].sort());
    expect(Object.keys(dark).sort()).toEqual([...themeColorNames].sort());
  });

  it('reads short, upper case and unprefixed hex values the same way', () => {
    const full = palette('#aabbcc');

    expect(palette('#abc')).toEqual(full);
    expect(palette('AABBCC')).toEqual(full);
    expect(palette('  #AaBbCc  ')).toEqual(full);
  });

  it('refuses values that are not 3- or 6-digit hex', () => {
    for (const hex of ['', '#abcd', '#gggggg', 'red', '#1234567']) {
      const result = createAccentThemePalette(hex);
      expect(result.success ? null : result.errors[0].message).toBe(
        'Accent color must be a 3- or 6-digit hex value.',
      );
    }
  });

  it('gives a gray accent no hue and no chroma in the neutrals', () => {
    const { light } = palette('#808080');

    expect(light['--primary']).toBe('oklch(0.480 0.000 0.0)');
    expect(light['--background']).toBe('oklch(0.985 0.000 0.0)');
  });

  it('caps the primary chroma at 0.16 and keeps chart chroma between 0.08 and 0.16', () => {
    const vivid = palette('#ff0000');
    const gray = palette('#808080');

    expect(parts(vivid.light['--primary'])[1]).toBeLessThanOrEqual(0.16);
    expect(parts(vivid.light['--chart-1'])[1]).toBe(0.16);
    expect(parts(gray.light['--chart-1'])[1]).toBe(0.08);
  });

  it('spreads the chart hues 72 degrees apart and copies them to the aliases', () => {
    const { light } = palette('#3366cc');
    const hue = (name: '--chart-1' | '--chart-2') => parts(light[name])[2];

    expect((hue('--chart-2') - hue('--chart-1') + 360) % 360).toBeCloseTo(72, 0);
    expect(light['--color-chart-3']).toBe(light['--chart-3']);
  });

  it('keeps the fixed colors and uses the primary for the ring', () => {
    const { light, dark } = palette('#cc3366');

    expect(light['--svg-base']).toBe('#7DBE5E');
    expect(dark['--svg-deep']).toBe('#2E6B34');
    expect(dark['--border']).toBe('oklch(1 0 0 / 10%)');
    expect(light['--ring']).toBe(light['--primary']);
    expect(dark['--sidebar-ring']).toBe(dark['--primary']);
  });

  it('picks black or white text on the primary color', () => {
    for (const hex of ['#000000', '#ffffff', '#ffff00', '#0000ff', DEFAULT_PROFILE_ACCENT_HEX]) {
      const { light, dark } = palette(hex);
      expect(['#ffffff', '#000000']).toContain(light['--primary-foreground']);
      expect(['#ffffff', '#000000']).toContain(dark['--primary-foreground']);
      expect(light['--svg-light']).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});
