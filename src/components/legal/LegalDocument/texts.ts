import type { StaticTexts } from '@/types/static-texts.types';

export const legalDocumentTexts = {
  lastUpdated: (date: string): string => `Last updated: ${date}`,
  contactPrompt: 'Questions about this document? Write to',
} as const satisfies StaticTexts;
