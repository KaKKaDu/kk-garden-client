import { AppError } from '@kk-garden/shared/errors';
import type {
  GardenGiftHistoryItem,
  GardenGiftHistoryResponse,
  GardenPaymentResponse,
} from '@kk-garden/shared/schemas';

type Summary = GardenPaymentResponse['payment'];

export const giftPayment = (
  fields: Partial<Summary> = {},
  mockConfirmationEnabled = true,
): GardenPaymentResponse => ({
  payment: {
    paymentId: 'gift-1',
    state: 'pending',
    isGift: true,
    invitationEmailStatus: 'not_sent',
    createdAt: '2026-12-07T09:00:00.000Z',
    paidAt: null,
    ...fields,
  },
  mockConfirmationEnabled,
});

export const historyItem = (
  fields: Partial<GardenGiftHistoryItem> = {},
): GardenGiftHistoryItem => ({
  paymentId: 'gift-1',
  recipientEmail: 'friend@example.com',
  state: 'paid',
  invitationEmailStatus: 'sent',
  createdAt: '2026-12-01T09:00:00.000Z',
  paidAt: '2026-12-01T09:05:00.000Z',
  ...fields,
});

export const historyPage = (
  items: GardenGiftHistoryItem[],
  page = 1,
  hasNextPage = false,
): GardenGiftHistoryResponse => ({ items, page, pageSize: 50, hasNextPage });

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
