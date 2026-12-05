import type { StaticTexts } from '@/types/static-texts.types';

export const ownershipVerificationHookTexts = {
  requestError: 'Could not check the garden integrity. Please try again.',
  accountUnavailable: 'Could not identify your signed-in account.',
} as const satisfies StaticTexts;
