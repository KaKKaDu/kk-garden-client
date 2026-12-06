import { describe, expect, it } from '@jest/globals';
import { getThemeService } from '../theme.container';
import { ThemeService } from '../theme.service';

describe('getThemeService', () => {
  it('returns a ThemeService', () => {
    expect(getThemeService()).toBeInstanceOf(ThemeService);
  });

  it('returns the same instance every time', () => {
    expect(getThemeService()).toBe(getThemeService());
  });
});
