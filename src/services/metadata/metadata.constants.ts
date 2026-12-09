import { aboutRoutePaths } from '@/features/about/constants/about-route.constants';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { legalRoutePaths } from '@/features/legal/constants/legal-route.constants';
import type { MetadataPageSlug } from './metadata.types';

export const metadataPagePaths = {
  home: authRoutePaths.main,
  signIn: authRoutePaths.signIn,
  about: aboutRoutePaths.about,
  approvals: '/approvals',
  assign: '/assign',
  payment: '/payment',
  present: '/present',
  hallOfGlory: '/present/hall-of-glory',
  profile: '/profile',
  deleteAccount: '/profile/delete-account',
  verification: '/verification',
  privacy: legalRoutePaths.privacy,
  terms: legalRoutePaths.terms,
} as const satisfies Record<MetadataPageSlug, string>;

export const metadataSitemapSlugs = [
  'home',
  'about',
  'signIn',
  'privacy',
  'terms',
] as const satisfies MetadataPageSlug[];

export const metadataSharedGardenPath = (grantId: string): string =>
  `/view/${encodeURIComponent(grantId)}`;

export const metadataImage = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
} as const;

export const metadataLocale = 'en_US';
