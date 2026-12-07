import { describe, expect, it } from '@jest/globals';
import { getGiftPaymentService } from '@/services/gift-payment/gift-payment.container';
import { GiftPaymentService } from '@/services/gift-payment/gift-payment.service';

describe('getGiftPaymentService', () => {
  it('returns a GiftPaymentService', () => {
    expect(getGiftPaymentService()).toBeInstanceOf(GiftPaymentService);
  });

  it('returns the same instance every time', () => {
    expect(getGiftPaymentService()).toBe(getGiftPaymentService());
  });
});
