import type { StaticTexts } from '@/types/static-texts.types';

export const giftCheckoutHookTexts = {
  create: 'Could not create the gift payment. Please try again.',
  confirm: 'Could not confirm the gift payment. Please try again.',
  confirmUnavailable: 'This gift payment cannot be confirmed right now.',
  retry: 'Could not retry the gift invitation. Please try again.',
  retryUnavailable: 'This gift invitation cannot be retried right now.',
  invalidResponse: 'The server did not confirm a pending gift payment.',
} as const satisfies StaticTexts;
