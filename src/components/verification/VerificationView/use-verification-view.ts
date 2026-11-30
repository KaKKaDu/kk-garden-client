'use client';

import type { OwnershipVerificationPoint } from '@kk-garden/shared/schemas';
import { useCallback, useMemo } from 'react';
import {
  ownershipVerificationPointKeys,
  type OwnershipVerificationPointKey,
} from '@/features/ownership/constants/ownership-verification.constants';
import { useOwnershipVerification } from '@/features/ownership/hooks/use-ownership-verification/use-ownership-verification';
import type { UseOwnershipVerificationResult } from '@/features/ownership/types/ownership-verification.types';
import { verificationCheckLabels } from '../VerificationCheckList/texts';
import { verificationActionsTexts } from '../VerificationActions/texts';
import type { VerificationCheckViewModel } from '../VerificationCheckList/verification-check-list.types';
import type { VerificationViewModel } from './verification-view.types';

export const useVerificationView = (): VerificationViewModel => {
  const ownershipVerification: UseOwnershipVerificationResult = useOwnershipVerification();
  const {
    canRunCheck,
    error,
    isAuthPending,
    isChecking,
    response,
    runCheck,
  }: UseOwnershipVerificationResult = ownershipVerification;
  const hasResponse: boolean = useMemo((): boolean => response !== null, [response]);
  const hasGarden: boolean = useMemo(
    (): boolean => response?.data.ownershipExists.status === 'success',
    [response?.data.ownershipExists.status],
  );
  const isWarning: boolean = useMemo(
    (): boolean => response !== null && response.percentage !== 100,
    [response],
  );
  const percentage: number | null = useMemo(
    (): number | null => response?.percentage ?? null,
    [response?.percentage],
  );
  const progressWidth: string = useMemo((): string => `${percentage ?? 0}%`, [percentage]);
  const isRunCheckDisabled: boolean = useMemo(
    (): boolean => isChecking || !canRunCheck,
    [canRunCheck, isChecking],
  );
  const runButtonText: string = useMemo(
    (): string =>
      isChecking
        ? verificationActionsTexts.checking
        : hasResponse || error !== null
          ? verificationActionsTexts.checkAgain
          : verificationActionsTexts.check,
    [error, hasResponse, isChecking],
  );
  const checks: VerificationCheckViewModel[] = useMemo(
    (): VerificationCheckViewModel[] =>
      response === null
        ? []
        : ownershipVerificationPointKeys.map((key: OwnershipVerificationPointKey) => {
            const point: OwnershipVerificationPoint = response.data[key];
            return { key, label: verificationCheckLabels[key], point };
          }),
    [response],
  );
  const onRunCheck = useCallback((): void => {
    void runCheck();
  }, [runCheck]);

  return useMemo<VerificationViewModel>(
    () => ({
      canRunCheck,
      checks,
      error,
      hasGarden,
      hasResponse,
      isAuthPending,
      isChecking,
      isRunCheckDisabled,
      isWarning,
      onRunCheck,
      percentage,
      progressWidth,
      runButtonText,
    }),
    [
      canRunCheck,
      checks,
      error,
      hasGarden,
      hasResponse,
      isAuthPending,
      isChecking,
      isRunCheckDisabled,
      isWarning,
      onRunCheck,
      percentage,
      progressWidth,
      runButtonText,
    ],
  );
};
