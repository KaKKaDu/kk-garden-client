import { AppError } from '@kk-garden/shared/errors';
import type {
  CurrentGardenPaymentResponse,
  GardenPaymentResponse,
} from '@kk-garden/shared/schemas';

type Summary = GardenPaymentResponse['payment'];

export const summary = (fields: Partial<Summary> = {}): Summary => ({
  paymentId: 'payment-1',
  state: 'pending',
  isGift: false,
  invitationEmailStatus: 'not_required',
  createdAt: '2026-12-07T09:00:00.000Z',
  paidAt: null,
  ...fields,
});

export const current = (
  payment: Summary | null,
  mockConfirmationEnabled = true,
): CurrentGardenPaymentResponse => ({ payment, mockConfirmationEnabled });

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
