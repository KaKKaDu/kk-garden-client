import type { StaticTexts } from '@/types/static-texts.types';

export const assignedGardenViewTexts = {
  loading: 'Loading your garden...',
  retry: 'Try again',
  visualisationLabel: 'Your assigned garden',
} as const satisfies StaticTexts;
