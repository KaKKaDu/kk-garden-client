import { describe, expect, it } from '@jest/globals';
import { getPaymentService } from '@/services/payment/payment.container';
import { PaymentService } from '@/services/payment/payment.service';

describe('getPaymentService', () => {
  it('returns a PaymentService', () => {
    expect(getPaymentService()).toBeInstanceOf(PaymentService);
  });

  it('returns the same instance every time', () => {
    expect(getPaymentService()).toBe(getPaymentService());
  });
});
