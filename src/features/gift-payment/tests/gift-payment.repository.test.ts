import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { GiftPaymentRepository } from '@/services/gift-payment/gift-payment.repository';
import { giftPayment, historyItem, historyPage } from './gift-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    }),
  );
const repository = new GiftPaymentRepository({ getUrl } as never);
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('GiftPaymentRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('creates a gift with a cleaned recipient email', async () => {
    respond(giftPayment());

    const result = await repository.createGiftPayment({ recipientEmail: '  Friend@Example.COM ' });

    expect(result).toEqual({ success: true, data: giftPayment() });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/payments/gifts', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipientEmail: 'friend@example.com' }),
    });
  });

  it('refuses an invalid recipient email without a request', async () => {
    const result = await repository.createGiftPayment({ recipientEmail: 'not-an-email' });

    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('confirms and retries by encoded payment id', async () => {
    respond(giftPayment({ state: 'paid' }));

    await repository.confirmMockGiftPayment('gift/1');
    await repository.retryGiftInvitation('gift/1');

    expect(getUrl.mock.calls.map(([path]) => path)).toEqual([
      '/payments/gift%2F1/mock-confirm',
      '/payments/gift%2F1/invitation/retry',
    ]);
  });

  it('lists the history with the page in the query string', async () => {
    respond(historyPage([historyItem()], 2, true));

    const result = await repository.listGiftHistory({ page: 2, pageSize: 50 });

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.garden.test/payments/gifts?page=2&pageSize=50',
    );
    expect(result).toEqual({ success: true, data: historyPage([historyItem()], 2, true) });
  });

  it('refuses a page size over 50 without a request', async () => {
    expect((await repository.listGiftHistory({ page: 1, pageSize: 51 })).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the server error message, or a status message without one', async () => {
    respond({ statusCode: 409, message: 'A gift for this email is already pending' }, 409);
    expect(messageOf(await repository.confirmMockGiftPayment('gift-1'))).toBe(
      'A gift for this email is already pending',
    );

    fetchMock.mockResolvedValue(new Response('Bad gateway', { status: 502 }));
    expect(messageOf(await repository.confirmMockGiftPayment('gift-1'))).toBe(
      'The gift payment request failed (502).',
    );
  });

  it('fails when the answer is not JSON or does not match the schema', async () => {
    fetchMock.mockResolvedValue(new Response('ok', { status: 200 }));
    expect((await repository.retryGiftInvitation('gift-1')).success).toBe(false);

    respond({ payment: null, mockConfirmationEnabled: true });
    expect((await repository.retryGiftInvitation('gift-1')).success).toBe(false);
  });

  it('fails when the API URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({ success: false, errors: [] });
    getUrl.mockReturnValueOnce({ success: true });

    expect(messageOf(await repository.confirmMockGiftPayment('gift-1'))).toBe(
      'Gift payment URL resolution failed.',
    );
    expect(messageOf(await repository.confirmMockGiftPayment('gift-1'))).toBe(
      'Gift payment URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
