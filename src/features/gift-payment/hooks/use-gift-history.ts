'use client';

import { handleError } from '@kk-garden/shared/errors';
import type { GardenGiftHistoryResponse } from '@kk-garden/shared/schemas';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLoggerService } from '@/services/logger/logger.container';
import { getGiftPaymentService } from '@/services/gift-payment/gift-payment.container';
import type { GiftPaymentHistoryResult } from '@/services/gift-payment/gift-payment.types';
import { giftPaymentErrorMessages } from '../constants/gift-payment.constants';

export type UseGiftHistoryResult = {
  error: string | null;
  history: GardenGiftHistoryResponse | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  loadHistory: () => Promise<void>;
  loadMore: () => Promise<void>;
};

const pageSize: number = 50;

const getHistoryError = (result: GiftPaymentHistoryResult): string | null => {
  if (!result.success) {
    return result.errors[0]?.message ?? giftPaymentErrorMessages.history;
  }
  return result.data === undefined ? giftPaymentErrorMessages.history : null;
};

export const useGiftHistory = (): UseGiftHistoryResult => {
  const [history, setHistory] = useState<GardenGiftHistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const isMounted = useRef<boolean>(false);
  const isRequestInProgress = useRef<boolean>(false);
  const requestSequence = useRef<number>(0);

  const loadHistory = useCallback(async (): Promise<void> => {
    if (isRequestInProgress.current) {
      return;
    }

    isRequestInProgress.current = true;
    const sequence: number = requestSequence.current + 1;
    requestSequence.current = sequence;
    setIsLoading(true);
    setError(null);

    try {
      const result: GiftPaymentHistoryResult = await getGiftPaymentService().listGiftHistory({
        page: 1,
        pageSize,
      });
      if (!isMounted.current || requestSequence.current !== sequence) {
        return;
      }

      const resultError: string | null = getHistoryError(result);
      if (resultError !== null) {
        setError(resultError);
        return;
      }
      if (!result.success || result.data === undefined) {
        setError(giftPaymentErrorMessages.history);
        return;
      }
      setHistory(result.data);
    } catch (loadError: unknown) {
      const failure = handleError(loadError);
      getLoggerService().report('gift-payment.listHistory', failure);
      if (isMounted.current && requestSequence.current === sequence) {
        setError(failure.errors[0]?.message ?? giftPaymentErrorMessages.history);
      }
    } finally {
      if (requestSequence.current === sequence) {
        isRequestInProgress.current = false;
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    }
  }, []);

  const loadMore = useCallback(async (): Promise<void> => {
    if (
      isRequestInProgress.current ||
      isLoading ||
      isLoadingMore ||
      history === null ||
      !history.hasNextPage
    ) {
      return;
    }

    isRequestInProgress.current = true;
    const sequence: number = requestSequence.current + 1;
    requestSequence.current = sequence;
    setIsLoadingMore(true);
    setError(null);

    try {
      const result: GiftPaymentHistoryResult = await getGiftPaymentService().listGiftHistory({
        page: history.page + 1,
        pageSize,
      });
      if (!isMounted.current || requestSequence.current !== sequence) {
        return;
      }

      const resultError: string | null = getHistoryError(result);
      if (resultError !== null) {
        setError(resultError);
        return;
      }
      if (!result.success || result.data === undefined) {
        setError(giftPaymentErrorMessages.history);
        return;
      }
      const nextPage: GardenGiftHistoryResponse = result.data;
      setHistory((previous) =>
        previous === null
          ? nextPage
          : { ...nextPage, items: [...previous.items, ...nextPage.items] },
      );
    } catch (loadError: unknown) {
      const failure = handleError(loadError);
      getLoggerService().report('gift-payment.loadMoreHistory', failure);
      if (isMounted.current && requestSequence.current === sequence) {
        setError(failure.errors[0]?.message ?? giftPaymentErrorMessages.history);
      }
    } finally {
      if (requestSequence.current === sequence) {
        isRequestInProgress.current = false;
        if (isMounted.current) {
          setIsLoadingMore(false);
        }
      }
    }
  }, [history, isLoading, isLoadingMore]);

  useEffect((): (() => void) => {
    isMounted.current = true;
    const timeoutId: number = window.setTimeout((): void => {
      void loadHistory();
    }, 0);
    return (): void => {
      window.clearTimeout(timeoutId);
      isMounted.current = false;
      isRequestInProgress.current = false;
      requestSequence.current += 1;
    };
  }, [loadHistory]);

  return useMemo(
    (): UseGiftHistoryResult => ({
      error,
      history,
      isLoading,
      isLoadingMore,
      loadHistory,
      loadMore,
    }),
    [error, history, isLoading, isLoadingMore, loadHistory, loadMore],
  );
};
