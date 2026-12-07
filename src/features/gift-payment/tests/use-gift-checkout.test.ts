/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { fail, giftPayment, ok } from './gift-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const service = {
  createGiftPayment: jest.fn<(request: object) => Promise<AnyResult>>(),
  confirmMockGiftPayment: jest.fn<(id: string) => Promise<AnyResult>>(),
  retryGiftInvitation: jest.fn<(id: string) => Promise<AnyResult>>(),
};
const report = jest.fn();
jest.unstable_mockModule('@/services/gift-payment/gift-payment.container', () => ({
  getGiftPaymentService: () => service,
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useGiftCheckout } =
  await import('@/components/gift-payment/PresentView/use-gift-checkout/use-gift-checkout');

const request = { recipientEmail: 'friend@example.com' };
const paidFailed = giftPayment({ state: 'paid', invitationEmailStatus: 'failed' });
const paidSent = giftPayment({ state: 'paid', invitationEmailStatus: 'sent' });
const renderCreated = async () => {
  const view = renderHook(() => useGiftCheckout());
  await act(() => view.result.current.createGiftPayment(request));
  return view;
};

describe('useGiftCheckout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    service.createGiftPayment.mockResolvedValue(ok(giftPayment()));
    service.confirmMockGiftPayment.mockResolvedValue(ok(paidSent));
    service.retryGiftInvitation.mockResolvedValue(ok(paidSent));
  });

  it('creates a pending gift and remembers the recipient', async () => {
    const { result } = await renderCreated();

    expect(service.createGiftPayment).toHaveBeenCalledWith(request);
    expect(result.current.giftPayment).toEqual(giftPayment());
    expect(result.current.recipientEmail).toBe('friend@example.com');
    expect(result.current.isCreating).toBe(false);
  });

  it('refuses an answer that is not a pending gift', async () => {
    service.createGiftPayment.mockResolvedValue(ok(giftPayment({ isGift: false })));

    const { result } = await renderCreated();

    expect(result.current.giftPayment).toBeNull();
    expect(result.current.error).toBe('The server did not confirm a pending gift payment.');
  });

  it('shows and logs a failed creation', async () => {
    service.createGiftPayment.mockResolvedValue(
      fail('A gift for this email is already pending', 409),
    );

    const { result } = await renderCreated();

    expect(result.current.error).toBe('A gift for this email is already pending');
    expect(report).toHaveBeenCalledWith('gift-payment.createGiftPayment', expect.anything());
  });

  it('confirms the created gift', async () => {
    const { result } = await renderCreated();

    await act(() => result.current.confirmGiftPayment());

    expect(service.confirmMockGiftPayment).toHaveBeenCalledWith('gift-1');
    expect(result.current.giftPayment).toEqual(paidSent);
  });

  it('refuses actions that do not fit the gift state', async () => {
    const { result } = renderHook(() => useGiftCheckout());
    await act(() => result.current.confirmGiftPayment());
    expect(result.current.error).toBe('This gift payment cannot be confirmed right now.');

    await act(() => result.current.createGiftPayment(request));
    await act(() => result.current.retryGiftInvitation());
    expect(result.current.error).toBe('This gift invitation cannot be retried right now.');
    expect(service.retryGiftInvitation).not.toHaveBeenCalled();
  });

  it('retries a failed invitation after confirmation', async () => {
    service.confirmMockGiftPayment.mockResolvedValue(ok(paidFailed));
    const { result } = await renderCreated();
    await act(() => result.current.confirmGiftPayment());

    await act(() => result.current.retryGiftInvitation());

    expect(service.retryGiftInvitation).toHaveBeenCalledWith('gift-1');
    expect(result.current.giftPayment).toEqual(paidSent);
  });

  it('keeps the gift and shows the error when the confirmation fails', async () => {
    service.confirmMockGiftPayment.mockResolvedValue({ success: false, errors: [] });
    const { result } = await renderCreated();

    await act(() => result.current.confirmGiftPayment());

    expect(result.current.error).toBe('Could not confirm the gift payment. Please try again.');
    expect(result.current.giftPayment).toEqual(giftPayment());
    expect(report).toHaveBeenCalledWith('gift-payment.confirmMockGiftPayment', expect.anything());
    expect(result.current.isConfirming).toBe(false);
  });

  it('ignores a second creation while one is running', async () => {
    let finish: (value: AnyResult) => void = () => undefined;
    service.createGiftPayment.mockReturnValueOnce(new Promise((done) => (finish = done)));
    const { result } = renderHook(() => useGiftCheckout());

    await act(async () => {
      void result.current.createGiftPayment(request);
      void result.current.createGiftPayment({ recipientEmail: 'other@example.com' });
    });
    await act(async () => finish(ok(giftPayment())));

    expect(service.createGiftPayment).toHaveBeenCalledTimes(1);
    expect(result.current.recipientEmail).toBe('friend@example.com');
  });
});
