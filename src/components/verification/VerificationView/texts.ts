import type { StaticTexts } from '@/types/static-texts.types';

export const verificationViewTexts = {
  noGarden: 'No garden ownership record was found. Some verification points may be blocked.',
  resultsLabel: 'Garden integrity results',
} as const satisfies StaticTexts;
