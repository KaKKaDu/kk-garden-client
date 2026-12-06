import { describe, expect, it } from '@jest/globals';
import {
  themeChartColorAliasNames,
  themeChartColorNames,
  themeColorNames,
  themeSvgColorNames,
} from '../theme.types';

describe('theme color names', () => {
  it('lists every color name once', () => {
    expect(new Set(themeColorNames).size).toBe(themeColorNames.length);
  });

  it('uses CSS custom property names only', () => {
    for (const name of themeColorNames) {
      expect(name).toMatch(/^--[a-z0-9-]+$/);
    }
  });

  it('has five chart colors, each with a matching Tailwind alias', () => {
    expect(themeChartColorNames).toHaveLength(5);
    expect(themeChartColorAliasNames).toEqual(
      themeChartColorNames.map((name) => name.replace('--', '--color-')),
    );
  });

  it('includes the chart, alias and SVG names in the full list', () => {
    for (const name of [
      ...themeChartColorNames,
      ...themeChartColorAliasNames,
      ...themeSvgColorNames,
    ]) {
      expect(themeColorNames).toContain(name);
    }
  });

  it('starts the full list with the chart colors and their aliases', () => {
    expect(themeColorNames.slice(0, 10)).toEqual([
      ...themeChartColorNames,
      ...themeChartColorAliasNames,
    ]);
  });
});
