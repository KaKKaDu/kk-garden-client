import type { StaticTexts } from '@/types/static-texts.types';

export const passkeyListItemTexts = {
  fallbackName: (createdAt: string): string =>
    createdAt.length > 0 ? `Passkey from ${createdAt}` : 'Passkey',
  nameLabel: 'Passkey name',
  rename: (name: string): string => `Rename ${name}`,
  saveName: 'Save name',
  cancelRename: 'Cancel renaming',
  remove: (name: string): string => `Remove ${name}`,
  confirmRemove: 'Remove',
  keep: 'Keep passkey',
} as const satisfies StaticTexts;
