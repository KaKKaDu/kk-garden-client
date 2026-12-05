import type { StaticTexts } from '@/types/static-texts.types';

export const accountDeletionDangerZoneTexts = {
  title: 'Danger zone',
  description:
    'Deleting this account permanently removes its profile, assigned garden, ownership, and garden-sharing data. This cannot be undone. Gift entitlements are retained but unlinked where needed.',
  freshSignInRule:
    'For your safety, deleting needs a sign-in from the last 5 minutes. If yours is older, you will be asked to sign in again first.',
  freshSignInRequired:
    'Your sign-in is older than 5 minutes. Sign in again, then come back to this page to delete the account.',
  signInAgain: 'Sign in again',
  signingOut: 'Signing out...',
  confirmationLabel: 'Type DELETE to confirm',
  confirmationPlaceholder: 'DELETE',
  confirmationHint: 'This permanently deletes the account and its assigned garden.',
  deleteAccount: 'Delete account permanently',
  deleting: 'Deleting account...',
} as const satisfies StaticTexts;
