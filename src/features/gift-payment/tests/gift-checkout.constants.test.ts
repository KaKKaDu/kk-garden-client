import { describe, expect, it } from '@jest/globals';
import {
  giftPaymentActions,
  giftPaymentStates,
} from '@/components/gift-payment/PresentView/use-gift-checkout/gift-checkout.constants';

describe('gift checkout constants', () => {
  it('lists the two actions on a gift', () => {
    expect(giftPaymentActions).toEqual(['confirm', 'retry']);
  });

  it('lists the gift states the checkout expects', () => {
    expect(giftPaymentStates).toEqual(['pending', 'paid']);
  });
});
