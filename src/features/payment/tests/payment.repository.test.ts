import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { PaymentRepository } from '@/services/payment/payment.repository';
import { current, summary } from './payment-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
const repository = new PaymentRepository({ getUrl } as never);
const response = { payment: summary(), mockConfirmationEnabled: true };
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('PaymentRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('reads the current payment with the session cookie and no cache', async () => {
    respond(current(null, false));

    expect(await repository.getCurrentPayment()).toEqual({
      success: true,
      data: current(null, false),
    });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/payments/current', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
  });

  it('creates a payment with an empty JSON body', async () => {
    respond(response);

    await repository.createPayment();

    expect(fetchMock.mock.calls[0]).toEqual([
      'https://api.garden.test/payments',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }),
    ]);
  });

  it('encodes the payment id in reads and confirmations', async () => {
    respond(response);

    await repository.getPayment('a/b c');
    await repository.confirmMockPayment('a/b c');

    expect(getUrl.mock.calls.map(([path]) => path)).toEqual([
      '/payments/a%2Fb%20c',
      '/payments/a%2Fb%20c/mock-confirm',
    ]);
    expect(fetchMock.mock.calls[1][1]).not.toHaveProperty('body');
  });

  it('fails on an error status', async () => {
    respond({ message: 'nope' }, 403);

    expect(messageOf(await repository.getCurrentPayment())).toBe(
      'The payment request failed (403).',
    );
  });

  it('fails when the answer does not match the schema', async () => {
    respond({ payment: summary({ state: 'lost' as never }), mockConfirmationEnabled: true });

    expect((await repository.getPayment('payment-1')).success).toBe(false);
  });

  it('fails when the API URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({ success: false, errors: [] });
    getUrl.mockReturnValueOnce({ success: true });

    expect(messageOf(await repository.getCurrentPayment())).toBe('Payment URL resolution failed.');
    expect(messageOf(await repository.getCurrentPayment())).toBe(
      'Payment URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('turns a network error into a failure', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    expect(messageOf(await repository.createPayment())).toBe('Failed to fetch');
  });
});
