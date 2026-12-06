import { describe, expect, it } from '@jest/globals';
import { pixelIconPaths } from '@/features/pixel-icons/constants/pixel-icon.constants';

describe('pixelIconPaths', () => {
  it('points every icon to an SVG file in the public root', () => {
    for (const path of Object.values(pixelIconPaths)) {
      expect(path).toMatch(/^\/[a-z-]+\.svg$/);
    }
  });

  it('uses a different file for every icon', () => {
    const paths = Object.values(pixelIconPaths);

    expect(new Set(paths).size).toBe(paths.length);
  });

  it('has the icons the header and certificate use', () => {
    expect(pixelIconPaths).toMatchObject({
      brush: '/brush.svg',
      logo: '/logo.svg',
      certificateFrame: '/certificate-frame.svg',
    });
  });
});
