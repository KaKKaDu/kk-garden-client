import type { StaticTexts } from '@/types/static-texts.types';

export const giftHistoryItemTexts = {
  recipient: 'Gifted to',
  paymentPending: 'Payment pending',
  paymentPaid: 'Paid',
  paymentFailed: 'Payment failed',
  paymentRefunded: 'Refunded',
  gardenDeleted: 'Garden deleted',
  invitationNotSent: 'Invitation not sent',
  invitationSent: 'Invitation sent',
  invitationFailed: 'Invitation delivery failed',
  invitationNotRequired: 'No invitation required',
  created: 'Created',
  paid: 'Paid',
} as const satisfies StaticTexts;
