import type { StaticTexts } from '@/types/static-texts.types';

export const accountDeletionHookTexts = {
  delete: 'Could not delete the account. Please try again.',
  invalidResponse: 'The server did not confirm account deletion.',
  signOut: 'Could not sign you out. Please try again.',
} as const satisfies StaticTexts;
