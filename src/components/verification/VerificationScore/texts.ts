import type { StaticTexts } from '@/types/static-texts.types';

export const verificationScoreTexts = {
  scoreLabel: 'Garden integrity score',
  successMessage: 'This garden passed all integrity checks.',
  warningTitle: 'Integrity check needs attention',
  warningDescription:
    'The integrity score is below 100%. Something may have been maliciously changed. Please contact the administrators.',
} as const satisfies StaticTexts;
