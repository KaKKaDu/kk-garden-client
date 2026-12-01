'use client';

import type {
  CreateGardenGiftPaymentRequest,
  GardenGiftHistoryQuery,
} from '@kk-garden/shared/schemas';
import type { GiftPaymentRepository } from './gift-payment.repository';
import type {
  GiftPaymentHistoryResult,
  GiftPaymentResult,
} from './gift-payment.types';

export class GiftPaymentService {
  public constructor(private readonly giftPaymentRepository: GiftPaymentRepository) {}

  public createGiftPayment(request: CreateGardenGiftPaymentRequest): Promise<GiftPaymentResult> {
    return this.giftPaymentRepository.createGiftPayment(request);
  }

  public confirmMockGiftPayment(paymentId: string): Promise<GiftPaymentResult> {
    return this.giftPaymentRepository.confirmMockGiftPayment(paymentId);
  }

  public retryGiftInvitation(paymentId: string): Promise<GiftPaymentResult> {
    return this.giftPaymentRepository.retryGiftInvitation(paymentId);
  }

  public listGiftHistory(query: GardenGiftHistoryQuery): Promise<GiftPaymentHistoryResult> {
    return this.giftPaymentRepository.listGiftHistory(query);
  }
}
