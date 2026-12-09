import { describe, expect, it } from '@jest/globals';
import { aboutRoutePaths } from '@/features/about/constants/about-route.constants';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';

describe('about constants', () => {
  it('serves the about page at /about', () => {
    expect(aboutRoutePaths).toEqual({ about: '/about' });
  });

  it('does not reuse the path of another page', () => {
    const otherPaths: string[] = [
      ...Object.values(authRoutePaths),
      ...Object.values(legalRoutePaths),
    ];

    expect(otherPaths).not.toContain(aboutRoutePaths.about);
  });
});
