import type { StaticTexts } from '@/types/static-texts.types';

export const notAssignedAccountBlockTexts = {
  title: 'This account has no garden assigned.',
  description: 'Complete the payment step before assigning garden ownership.',
  paidDescription: 'Payment is complete. Continue to assign garden ownership.',
  checkingPayment: 'Checking payment status...',
  payment: 'Continue to payment',
  assign: 'Continue to assignment',
} as const satisfies StaticTexts;
