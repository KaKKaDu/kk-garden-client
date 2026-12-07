import { describe, expect, it, jest } from '@jest/globals';
import { GiftPaymentService } from '@/services/gift-payment/gift-payment.service';
import { giftPayment, historyPage, ok } from './gift-fixtures';

const repository = {
  createGiftPayment: jest.fn(async (request: object) => ({ ...ok(giftPayment()), request })),
  confirmMockGiftPayment: jest.fn(async (id: string) => ({ ...ok(giftPayment()), id })),
  retryGiftInvitation: jest.fn(async (id: string) => ({ ...ok(giftPayment()), id })),
  listGiftHistory: jest.fn(async (query: object) => ({ ...ok(historyPage([])), query })),
};
const service = new GiftPaymentService(repository as never);

describe('GiftPaymentService', () => {
  it('passes gift creation to the repository', async () => {
    const result = await service.createGiftPayment({ recipientEmail: 'friend@example.com' });

    expect(result).toMatchObject({ request: { recipientEmail: 'friend@example.com' } });
  });

  it('passes confirmation to the repository', async () => {
    expect(await service.confirmMockGiftPayment('gift-1')).toMatchObject({ id: 'gift-1' });
  });

  it('passes invitation retries to the repository', async () => {
    expect(await service.retryGiftInvitation('gift-2')).toMatchObject({ id: 'gift-2' });
  });

  it('passes history queries to the repository', async () => {
    expect(await service.listGiftHistory({ page: 2, pageSize: 50 })).toMatchObject({
      query: { page: 2, pageSize: 50 },
    });
  });
});
