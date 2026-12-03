import type { StaticTexts } from '@/types/static-texts.types';

export const accountDeletionDangerZoneTexts = {
  title: 'Danger zone',
  description:
    'Deleting this account permanently removes its profile, assigned garden, ownership, and garden-sharing data. This cannot be undone. Gift entitlements are retained but unlinked where needed.',
  confirmationLabel: 'Type DELETE to confirm',
  confirmationPlaceholder: 'DELETE',
  confirmationHint: 'This permanently deletes the account and its assigned garden.',
  deleteAccount: 'Delete account permanently',
  deleting: 'Deleting account...',
} satisfies StaticTexts;
