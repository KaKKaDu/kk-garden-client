import type { SuccessDataAny } from '@kk-garden/shared/errors';
import type {
  GardenGiftHistoryResponse,
  GardenPaymentResponse,
} from '@kk-garden/shared/schemas';

export type GiftPaymentResult = SuccessDataAny<GardenPaymentResponse>;
export type GiftPaymentHistoryResult = SuccessDataAny<GardenGiftHistoryResponse>;
