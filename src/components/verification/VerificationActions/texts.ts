import type { StaticTexts } from '@/types/static-texts.types';

export const verificationActionsTexts = {
  loadingAccount: 'Loading your account...',
  accountUnavailable: 'Your signed-in account is not available. Refresh the page to try again.',
  check: 'Check',
  checkAgain: 'Check again',
  checking: 'Checking...',
} as const satisfies StaticTexts;
