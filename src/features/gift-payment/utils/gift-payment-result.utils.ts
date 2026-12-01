import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import type { GiftPaymentResult } from '@/services/gift-payment/gift-payment.types';

type GiftPaymentState = 'pending' | 'paid';

export const getGiftPaymentResultData = (
  result: GiftPaymentResult,
  fallbackMessage: string,
  expectedState: GiftPaymentState,
): GardenPaymentResponse => {
  if (!result.success) {
    throw result.errors[0] ?? new Error(fallbackMessage);
  }
  if (result.data === undefined) {
    throw new Error(fallbackMessage);
  }
  if (!result.data.payment.isGift || result.data.payment.state !== expectedState) {
    throw new Error(fallbackMessage);
  }

  return result.data;
};
