import type { StaticTexts } from '@/types/static-texts.types';

export const ownedGardenHookTexts = {
  loadError: 'Could not load your garden. Please try again.',
  invalidResponse: 'The garden response did not contain exactly one garden.',
} as const satisfies StaticTexts;
