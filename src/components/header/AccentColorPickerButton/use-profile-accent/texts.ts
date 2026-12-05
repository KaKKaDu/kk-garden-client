import type { StaticTexts } from '@/types/static-texts.types';

export const profileAccentTexts = {
  previewError: 'Could not preview this accent colour.',
  profileRequired: 'Set up your profile before choosing an accent colour.',
  saveError: 'Could not save your accent colour.',
  saved: 'Accent colour saved.',
} as const satisfies StaticTexts;
