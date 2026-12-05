import type { StaticTexts } from '@/types/static-texts.types';

export const assignedAccountBlockTexts = {
  title: 'A garden is already assigned to this account.',
  description: 'This account already has a garden. Continue to the home page.',
} as const satisfies StaticTexts;
