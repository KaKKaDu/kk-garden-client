import type { StaticTexts } from '@/types/static-texts.types';

export const searchBarTexts = {
  sectionLabel: 'Search profiles by lookup code',
  label: 'Lookup code',
  placeholder: 'Enter a 16-character code',
  help: 'Search updates automatically when the code is complete.',
} as const satisfies StaticTexts;
