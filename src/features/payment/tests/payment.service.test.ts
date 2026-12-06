import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { PaymentService } from '@/services/payment/payment.service';
import { current, fail, ok, summary } from './payment-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const paid = ok({ payment: summary({ state: 'paid' }), mockConfirmationEnabled: true });
const createRepository = () => ({
  getCurrentPayment: jest.fn<() => Promise<AnyResult>>(async () => ok(current(null))),
  createPayment: jest.fn<() => Promise<AnyResult>>(async () =>
    ok({ payment: summary(), mockConfirmationEnabled: true }),
  ),
  confirmMockPayment: jest.fn<(id: string) => Promise<AnyResult>>(async () => paid),
  getPayment: jest.fn<(id: string) => Promise<AnyResult>>(async () => paid),
});

describe('PaymentService', () => {
  let repository: ReturnType<typeof createRepository>;
  let service: PaymentService;

  beforeEach(() => {
    repository = createRepository();
    service = new PaymentService(repository as never);
  });

  it('passes current payment reads and creation to the repository', async () => {
    expect(await service.getCurrentPayment()).toEqual(ok(current(null)));
    expect((await service.createPayment()).success).toBe(true);
    expect(repository.createPayment).toHaveBeenCalledTimes(1);
  });

  it('confirms a mock payment and then reads it again', async () => {
    expect(await service.confirmMockPayment('payment-1')).toEqual(paid);
    expect(repository.confirmMockPayment).toHaveBeenCalledWith('payment-1');
    expect(repository.getPayment).toHaveBeenCalledWith('payment-1');
  });

  it('returns a failed confirmation without reading the payment', async () => {
    const failure = fail('Payment is not pending', 409);
    repository.confirmMockPayment.mockResolvedValue(failure);

    expect(await service.confirmMockPayment('payment-1')).toEqual(failure);
    expect(repository.getPayment).not.toHaveBeenCalled();
  });

  it('fails when the confirmation returns no data', async () => {
    repository.confirmMockPayment.mockResolvedValue({ success: true });

    const result = await service.confirmMockPayment('payment-1');

    expect(result.success ? null : result.errors[0].message).toBe(
      'Payment confirmation returned no data.',
    );
    expect(repository.getPayment).not.toHaveBeenCalled();
  });

  it('returns a failed read after the confirmation', async () => {
    const failure = fail('Server down');
    repository.getPayment.mockResolvedValue(failure);

    expect(await service.confirmMockPayment('payment-1')).toEqual(failure);
  });
});
