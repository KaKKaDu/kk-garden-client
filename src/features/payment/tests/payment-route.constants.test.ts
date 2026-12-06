import { describe, expect, it } from '@jest/globals';
import { paymentRoutePaths } from '@/features/payment/constants/payment-route.constants';

describe('paymentRoutePaths', () => {
  it('has the payment page', () => {
    expect(paymentRoutePaths).toEqual({ payment: '/payment' });
  });
});
