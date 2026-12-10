import type { StaticTexts } from '@/types/static-texts.types';

export const passkeySettingsTexts = {
  sectionLabel: 'Privacy and security',
  loading: 'Loading passkeys',
  listLabel: 'Your passkeys',
  empty: 'No passkeys yet.',
  addPasskey: 'Add passkey',
  addingPasskey: 'Waiting for your device...',
  freshSignInRule: 'Renaming or removing a passkey needs a sign-in from the last 5 minutes.',
  signInAgain: 'Sign in again',
  signingOut: 'Signing out...',
} as const satisfies StaticTexts;
