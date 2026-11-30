'use client';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import type { VerifyRootResponse } from '@kk-garden/shared/schemas';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getLoggerService } from '@/services/logger/logger.container';
import { getOwnershipCheckService } from '@/services/ownership-check/ownership-check.container';
import type { OwnershipCheckResult } from '@/services/ownership-check/ownership-check.types';
import type { UseOwnershipVerificationResult } from '../../types/ownership-verification.types';
import { ownershipVerificationHookTexts as texts } from './texts';

export const useOwnershipVerification = (): UseOwnershipVerificationResult => {
  const { isPending: isAuthPending, user } = useAuth();
  const userId: string | null = useMemo((): string | null => user?.id ?? null, [user?.id]);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [response, setResponse] = useState<VerifyRootResponse | null>(null);
  const hasRunInitialCheck = useRef<boolean>(false);
  const canRunCheck: boolean = useMemo(
    (): boolean => !isAuthPending && userId !== null,
    [isAuthPending, userId],
  );
  const runCheck = useCallback(async (): Promise<void> => {
    setError(null);
    setResponse(null);
    setIsChecking(true);

    try {
      if (userId === null) {
        throw new Error(texts.accountUnavailable);
      }

      const result: OwnershipCheckResult = await getOwnershipCheckService().checkOwnership(userId);

      if (!result.success) {
        throw result.errors[0] ?? new Error(texts.requestError);
      }
      if (result.data === undefined) {
        throw new Error(texts.requestError);
      }

      setResponse(result.data);
    } catch (verificationError: unknown) {
      const failure: SuccessDataAny = handleError(verificationError);
      getLoggerService().report('ownership.verifyGarden', failure);
      setError(failure.errors[0]?.message ?? texts.requestError);
    } finally {
      setIsChecking(false);
    }
  }, [userId]);

  useEffect((): void => {
    if (!canRunCheck || hasRunInitialCheck.current) {
      return;
    }

    hasRunInitialCheck.current = true;
    void runCheck();
  }, [canRunCheck, runCheck]);

  return useMemo<UseOwnershipVerificationResult>(
    () => ({
      canRunCheck,
      error,
      isAuthPending,
      isChecking,
      response,
      runCheck,
    }),
    [canRunCheck, error, isAuthPending, isChecking, response, runCheck],
  );
};
