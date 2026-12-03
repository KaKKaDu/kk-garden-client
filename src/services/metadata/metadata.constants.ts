import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import type { MetadataPageSlug } from './metadata.types';

export const metadataPagePaths = {
  home: authRoutePaths.main,
  signIn: authRoutePaths.signIn,
  approvals: '/approvals',
  assign: '/assign',
  payment: '/payment',
  present: '/present',
  hallOfGlory: '/present/hall-of-glory',
  profile: '/profile',
  deleteAccount: '/profile/delete-account',
  verification: '/verification',
} as const satisfies Record<MetadataPageSlug, string>;

export const metadataSitemapSlugs = ['home', 'signIn'] as const satisfies MetadataPageSlug[];

export const metadataSharedGardenPath = (grantId: string): string =>
  `/view/${encodeURIComponent(grantId)}`;

export const metadataImage = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
} as const;

export const metadataLocale = 'en_US';
