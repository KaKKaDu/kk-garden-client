'use client';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import {
  CreateGardenGiftPaymentRequestSchema,
  type CreateGardenGiftPaymentRequest,
  type GardenPaymentResponse,
} from '@kk-garden/shared/schemas';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLoggerService } from '@/services/logger/logger.container';
import { getGiftPaymentService } from '@/services/gift-payment/gift-payment.container';
import type { GiftPaymentResult } from '@/services/gift-payment/gift-payment.types';
import type { giftPaymentActions, giftPaymentStates } from './gift-checkout.constants';
import { giftCheckoutHookTexts as texts } from './texts';

type GiftPaymentAction = (typeof giftPaymentActions)[number];
type GiftPaymentState = (typeof giftPaymentStates)[number];

type UseGiftCheckoutResult = {
  error: string | null;
  giftPayment: GardenPaymentResponse | null;
  isCreating: boolean;
  isConfirming: boolean;
  isRetrying: boolean;
  recipientEmail: string | null;
  createGiftPayment: (request: CreateGardenGiftPaymentRequest) => Promise<void>;
  confirmGiftPayment: () => Promise<void>;
  retryGiftInvitation: () => Promise<void>;
};

const getGiftPaymentResultData = (
  result: GiftPaymentResult,
  fallbackMessage: string,
  expectedState: GiftPaymentState,
): GardenPaymentResponse => {
  if (!result.success) {
    throw result.errors[0] ?? new Error(fallbackMessage);
  }
  if (result.data === undefined) {
    throw new Error(fallbackMessage);
  }
  if (!result.data.payment.isGift || result.data.payment.state !== expectedState) {
    throw new Error(fallbackMessage);
  }

  return result.data;
};

export const useGiftCheckout = (): UseGiftCheckoutResult => {
  const [error, setError] = useState<string | null>(null);
  const [giftPayment, setGiftPayment] = useState<GardenPaymentResponse | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const [recipientEmail, setRecipientEmail] = useState<string | null>(null);
  const isMounted = useRef<boolean>(false);
  const isRequestInProgress = useRef<boolean>(false);

  useEffect((): (() => void) => {
    isMounted.current = true;

    return (): void => {
      isMounted.current = false;
    };
  }, []);

  const createGiftPayment = useCallback(
    async (request: CreateGardenGiftPaymentRequest): Promise<void> => {
      if (isRequestInProgress.current) {
        return;
      }

      isRequestInProgress.current = true;
      setIsCreating(true);
      setError(null);

      try {
        const validatedRequest: CreateGardenGiftPaymentRequest =
          CreateGardenGiftPaymentRequestSchema.parse(request);
        const result: GiftPaymentResult =
          await getGiftPaymentService().createGiftPayment(validatedRequest);
        const data: GardenPaymentResponse = getGiftPaymentResultData(
          result,
          texts.invalidResponse,
          'pending',
        );

        if (isMounted.current) {
          setGiftPayment(data);
          setRecipientEmail(validatedRequest.recipientEmail);
        }
      } catch (createError: unknown) {
        const failure: SuccessDataAny = handleError(createError);
        getLoggerService().report('gift-payment.createGiftPayment', failure);

        if (isMounted.current) {
          setError(failure.errors[0]?.message ?? texts.create);
        }
      } finally {
        isRequestInProgress.current = false;

        if (isMounted.current) {
          setIsCreating(false);
        }
      }
    },
    [],
  );

  const runGiftPaymentAction = useCallback(
    async (action: GiftPaymentAction): Promise<void> => {
      const currentPayment = giftPayment?.payment;
      const isAvailable: boolean =
        action === 'confirm'
          ? currentPayment?.isGift === true &&
            currentPayment.state === 'pending' &&
            giftPayment?.mockConfirmationEnabled === true
          : currentPayment?.isGift === true &&
            currentPayment.state === 'paid' &&
            currentPayment.invitationEmailStatus !== 'sent';

      if (!isAvailable) {
        setError(action === 'confirm' ? texts.confirmUnavailable : texts.retryUnavailable);
        return;
      }
      if (isRequestInProgress.current || currentPayment === undefined) {
        return;
      }

      isRequestInProgress.current = true;
      if (action === 'confirm') {
        setIsConfirming(true);
      } else {
        setIsRetrying(true);
      }
      setError(null);

      try {
        const service = getGiftPaymentService();
        const result: GiftPaymentResult =
          action === 'confirm'
            ? await service.confirmMockGiftPayment(currentPayment.paymentId)
            : await service.retryGiftInvitation(currentPayment.paymentId);
        const expectedState: GiftPaymentState = 'paid';
        const fallbackMessage: string = action === 'confirm' ? texts.confirm : texts.retry;
        const data: GardenPaymentResponse = getGiftPaymentResultData(
          result,
          fallbackMessage,
          expectedState,
        );

        if (isMounted.current) {
          setGiftPayment(data);
        }
      } catch (actionError: unknown) {
        const failure: SuccessDataAny = handleError(actionError);
        const operationName: string =
          action === 'confirm'
            ? 'gift-payment.confirmMockGiftPayment'
            : 'gift-payment.retryGiftInvitation';
        const fallbackMessage: string = action === 'confirm' ? texts.confirm : texts.retry;
        getLoggerService().report(operationName, failure);

        if (isMounted.current) {
          setError(failure.errors[0]?.message ?? fallbackMessage);
        }
      } finally {
        isRequestInProgress.current = false;
        if (isMounted.current) {
          setIsConfirming(false);
          setIsRetrying(false);
        }
      }
    },
    [giftPayment],
  );
  const confirmGiftPayment = useCallback(
    (): Promise<void> => runGiftPaymentAction('confirm'),
    [runGiftPaymentAction],
  );
  const retryGiftInvitation = useCallback(
    (): Promise<void> => runGiftPaymentAction('retry'),
    [runGiftPaymentAction],
  );

  return useMemo<UseGiftCheckoutResult>(
    () => ({
      error,
      giftPayment,
      isCreating,
      isConfirming,
      isRetrying,
      recipientEmail,
      createGiftPayment,
      confirmGiftPayment,
      retryGiftInvitation,
    }),
    [
      confirmGiftPayment,
      createGiftPayment,
      error,
      giftPayment,
      isConfirming,
      isCreating,
      isRetrying,
      recipientEmail,
      retryGiftInvitation,
    ],
  );
};
