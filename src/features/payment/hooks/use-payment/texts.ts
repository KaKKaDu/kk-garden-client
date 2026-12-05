import type { StaticTexts } from '@/types/static-texts.types';

export const paymentHookTexts = {
  load: 'Could not load payment status.',
  start: 'Could not start the mock payment.',
  confirm: 'Could not confirm the mock payment.',
  confirmUnavailable: 'This payment can no longer be confirmed here. Refresh the status.',
} as const satisfies StaticTexts;
