import { getApiService } from '@/services/api/api.container';
import { GiftPaymentRepository } from './gift-payment.repository';
import { GiftPaymentService } from './gift-payment.service';

const giftPaymentRepository: GiftPaymentRepository = new GiftPaymentRepository(getApiService());
const giftPaymentService: GiftPaymentService = new GiftPaymentService(giftPaymentRepository);

export const getGiftPaymentService = (): GiftPaymentService => giftPaymentService;
