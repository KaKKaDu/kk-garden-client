'use client';

import { handleError } from '@kk-garden/shared/errors';
import { useEffect, useMemo, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOwnershipStore } from '@/features/ownership/store/ownership.store';
import { getLoggerService } from '@/services/logger/logger.container';
import { getOwnershipCheckService } from '@/services/ownership-check/ownership-check.container';
import { getResultData } from '@/utils/result-data.utils';
import { ownershipCheckProviderTexts as texts } from './texts';

type OwnershipCheckProviderProps = {
  children: ReactNode;
};

export const OwnershipCheckProvider = ({ children }: OwnershipCheckProviderProps): ReactNode => {
  const { isAuthenticated, isPending, user } = useAuth();
  const setError = useOwnershipStore((state) => state.setError);
  const setLoading = useOwnershipStore((state) => state.setLoading);
  const setCheck = useOwnershipStore((state) => state.setCheck);
  const reset = useOwnershipStore((state) => state.reset);
  const checkRequest: number = useOwnershipStore((state) => state.checkRequest);
  const userId: string | null = useMemo((): string | null => user?.id ?? null, [user?.id]);

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!isAuthenticated || userId === null) {
      reset();
      return;
    }

    let active = true;
    setLoading(userId);

    const checkOwnership = async (): Promise<void> => {
      try {
        const result = await getOwnershipCheckService().checkOwnership();
        const check = getResultData(result, texts.checkError);

        if (active) {
          setCheck(userId, check.data);
        }
      } catch (error: unknown) {
        if (active) {
          getLoggerService().report('ownership.check', handleError(error));
          setError(userId, texts.checkError);
        }
      }
    };

    void checkOwnership();

    return (): void => {
      active = false;
    };
  }, [checkRequest, isAuthenticated, isPending, reset, setCheck, setError, setLoading, userId]);

  return children;
};
