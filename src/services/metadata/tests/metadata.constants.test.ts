import { describe, expect, it } from '@jest/globals';
import { aboutRoutePaths } from '@/features/about/constants/about-route.constants';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';
import {
  metadataImage,
  metadataLocale,
  metadataPagePaths,
  metadataSharedGardenPath,
  metadataSitemapSlugs,
} from '../metadata.constants';
import { metadataTexts } from '../texts';

describe('metadata constants', () => {
  it('has a path for every page that has texts', () => {
    expect(Object.keys(metadataPagePaths).sort()).toEqual(Object.keys(metadataTexts.pages).sort());
  });

  it('takes the home and sign-in paths from the auth routes', () => {
    expect(metadataPagePaths.home).toBe(authRoutePaths.main);
    expect(metadataPagePaths.signIn).toBe(authRoutePaths.signIn);
  });

  it('takes the about page path from the about routes', () => {
    expect(metadataPagePaths.about).toBe(aboutRoutePaths.about);
  });

  it('takes the legal page paths from the legal routes', () => {
    expect(metadataPagePaths.privacy).toBe(legalRoutePaths.privacy);
    expect(metadataPagePaths.terms).toBe(legalRoutePaths.terms);
  });

  it('uses absolute paths only', () => {
    for (const path of Object.values(metadataPagePaths)) {
      expect(path.startsWith('/')).toBe(true);
    }
  });

  it('lists only public pages in the sitemap', () => {
    expect(metadataSitemapSlugs).toEqual(['home', 'about', 'signIn', 'privacy', 'terms']);
  });

  it('builds a shared garden path and encodes the grant id', () => {
    expect(metadataSharedGardenPath('grant-1')).toBe('/view/grant-1');
    expect(metadataSharedGardenPath('a/b?c')).toBe('/view/a%2Fb%3Fc');
  });

  it('uses a 1200 by 630 share image and the US English locale', () => {
    expect(metadataImage).toEqual({ url: '/og-image.png', width: 1200, height: 630 });
    expect(metadataLocale).toBe('en_US');
  });
});
