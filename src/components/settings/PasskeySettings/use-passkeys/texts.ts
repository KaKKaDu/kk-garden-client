import type { StaticTexts } from '@/types/static-texts.types';

export const usePasskeysTexts = {
  load: 'Could not load your passkeys.',
  add: 'Could not add a passkey.',
  added: 'Passkey added.',
  rename: 'Could not rename the passkey.',
  renamed: 'Passkey renamed.',
  remove: 'Could not remove the passkey.',
  removed: 'Passkey removed.',
  signOut: 'Could not sign out. Please try again.',
} as const satisfies StaticTexts;
