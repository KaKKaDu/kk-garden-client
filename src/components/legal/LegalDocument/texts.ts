import type { StaticTexts } from '@/types/static-texts.types';

export const legalDocumentTexts = {
  brand: '2k-garden',
  lastUpdated: (date: string): string => `Last updated: ${date}`,
} as const satisfies StaticTexts;
