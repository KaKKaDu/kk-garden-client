/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { current, fail, ok, summary } from './payment-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const paymentService = {
  getCurrentPayment: jest.fn<() => Promise<AnyResult>>(),
  createPayment: jest.fn<() => Promise<AnyResult>>(),
  confirmMockPayment: jest.fn<(id: string) => Promise<AnyResult>>(),
};
const report = jest.fn();
jest.unstable_mockModule('@/services/payment/payment.container', () => ({
  getPaymentService: () => paymentService,
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { usePayment } = await import('@/features/payment/hooks/use-payment/use-payment');

const renderLoaded = async () => {
  const view = renderHook(() => usePayment());
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
};

describe('usePayment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    paymentService.getCurrentPayment.mockResolvedValue(ok(current(null)));
    paymentService.createPayment.mockResolvedValue(
      ok({ payment: summary(), mockConfirmationEnabled: true }),
    );
    paymentService.confirmMockPayment.mockResolvedValue(
      ok({ payment: summary({ state: 'paid' }), mockConfirmationEnabled: true }),
    );
  });

  it('loads the current payment', async () => {
    const view = renderHook(() => usePayment());
    expect(view.result.current.isLoading).toBe(true);

    await waitFor(() => expect(view.result.current.isLoading).toBe(false));

    expect(view.result.current.currentPayment).toEqual(current(null));
    expect(view.result.current.error).toBeNull();
  });

  it('shows and logs a load error, and refreshes after it', async () => {
    paymentService.getCurrentPayment.mockResolvedValueOnce(fail('Server down'));
    const { result } = await renderLoaded();

    expect(result.current.error).toBe('Could not load payment status.');
    expect(report).toHaveBeenCalledWith(
      'payment.load',
      expect.objectContaining({ success: false }),
    );

    await act(() => result.current.refreshPayment());

    expect(result.current.error).toBeNull();
    expect(result.current.currentPayment).toEqual(current(null));
  });

  it('starts a payment and stores it', async () => {
    const { result } = await renderLoaded();

    await act(() => result.current.startPayment());

    expect(result.current.currentPayment).toEqual(current(summary()));
    expect(result.current.isStarting).toBe(false);
  });

  it('shows a start error', async () => {
    paymentService.createPayment.mockResolvedValue(fail('No provider', 503));
    const { result } = await renderLoaded();

    await act(() => result.current.startPayment());

    expect(result.current.error).toBe('Could not start the mock payment.');
    expect(report).toHaveBeenCalledWith('payment.create', expect.anything());
  });

  it('confirms a pending own payment', async () => {
    paymentService.getCurrentPayment.mockResolvedValue(ok(current(summary())));
    const { result } = await renderLoaded();

    await act(() => result.current.confirmPayment());

    expect(paymentService.confirmMockPayment).toHaveBeenCalledWith('payment-1');
    expect(result.current.currentPayment?.payment?.state).toBe('paid');
  });

  it('refreshes instead of confirming a gift or a payment without mock confirmation', async () => {
    paymentService.getCurrentPayment.mockResolvedValue(ok(current(summary({ isGift: true }))));
    const { result } = await renderLoaded();

    await act(() => result.current.confirmPayment());

    expect(paymentService.confirmMockPayment).not.toHaveBeenCalled();
    expect(paymentService.getCurrentPayment).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBe(
      'This payment can no longer be confirmed here. Refresh the status.',
    );
  });

  it('shows a confirmation error', async () => {
    paymentService.getCurrentPayment.mockResolvedValue(ok(current(summary())));
    paymentService.confirmMockPayment.mockResolvedValue(fail('Not pending', 409));
    const { result } = await renderLoaded();

    await act(() => result.current.confirmPayment());

    expect(result.current.error).toBe('Could not confirm the mock payment.');
    expect(report).toHaveBeenCalledWith('payment.confirmMock', expect.anything());
    expect(result.current.isConfirming).toBe(false);
  });

  it('ignores a load that ends after unmounting', async () => {
    let finish: (value: AnyResult) => void = () => undefined;
    paymentService.getCurrentPayment.mockReturnValue(new Promise((done) => (finish = done)));
    const errors = jest.spyOn(console, 'error');
    const { unmount } = renderHook(() => usePayment());

    unmount();
    await act(async () => finish(ok(current(null))));

    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
