import { describe, expect, it } from '@jest/globals';
import { getPixelIconService } from '@/services/pixel-icon/pixel-icon.container';
import { PixelIconService } from '@/services/pixel-icon/pixel-icon.service';

describe('getPixelIconService', () => {
  it('returns a PixelIconService', () => {
    expect(getPixelIconService()).toBeInstanceOf(PixelIconService);
  });

  it('returns the same instance every time', () => {
    expect(getPixelIconService()).toBe(getPixelIconService());
  });
});
