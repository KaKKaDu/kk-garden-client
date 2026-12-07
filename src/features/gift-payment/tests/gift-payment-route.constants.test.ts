import { describe, expect, it } from '@jest/globals';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';

describe('giftPaymentRoutePaths', () => {
  it('has the gift page and the Hall of Glory under it', () => {
    expect(giftPaymentRoutePaths).toEqual({
      present: '/present',
      hallOfGlory: '/present/hall-of-glory',
    });
  });
});
