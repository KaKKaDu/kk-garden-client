import type { StaticTexts } from '@/types/static-texts.types';

export const presentViewTexts = {
  title: 'Send a gift',
  hallOfGlory: 'Hall of Glory',
  recipientEmailLabel: 'Recipient email',
  recipientEmailPlaceholder: "Gift recipient's email",
  payerEmailNotice: 'The recipient will see your email address on their payment page.',
  pendingStatus: 'Gift payment pending confirmation.',
  unavailableStatus: 'Gift payment confirmation is unavailable.',
  deliveredStatus: 'Gift payment confirmed and invitation sent.',
  invitationFailedStatus: 'Gift payment confirmed, but invitation delivery failed.',
  confirmMockPayment: 'Confirm mock payment',
  retryGiftInvitation: 'Retry gift invitation',
} as const satisfies StaticTexts;
