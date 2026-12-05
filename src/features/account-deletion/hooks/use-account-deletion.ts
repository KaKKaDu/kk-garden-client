'use client';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import { DeleteAccountRequestSchema, type DeleteAccountRequest } from '@kk-garden/shared/schemas';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAuthOperationErrorMessage } from '@/features/auth/utils/auth-result.utils';
import type { SignOutData } from '@/services/auth/auth.types';
import { getLoggerService } from '@/services/logger/logger.container';
import { getAccountDeletionService } from '@/services/account-deletion/account-deletion.container';
import type { AccountDeletionResult } from '@/services/account-deletion/account-deletion.types';
import {
  accountDeletionErrorMessages,
  accountDeletionStaleSessionStatus,
} from '../constants/account-deletion.constants';

export type UseAccountDeletionResult = {
  error: string | null;
  isDeleting: boolean;
  isSigningOut: boolean;
  requiresFreshSignIn: boolean;
  deleteAccount: (confirmation: string) => Promise<void>;
  signInAgain: () => Promise<void>;
};

export const useAccountDeletion = (): UseAccountDeletionResult => {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);
  const [requiresFreshSignIn, setRequiresFreshSignIn] = useState<boolean>(false);
  const { signOut } = useAuth();
  const isMounted = useRef<boolean>(false);
  const isRequestInProgress = useRef<boolean>(false);

  useEffect((): (() => void) => {
    isMounted.current = true;

    return (): void => {
      isMounted.current = false;
    };
  }, []);

  const deleteAccount = useCallback(async (confirmation: string): Promise<void> => {
    if (isRequestInProgress.current) {
      return;
    }

    isRequestInProgress.current = true;
    setIsDeleting(true);
    setError(null);
    setRequiresFreshSignIn(false);

    try {
      const request: DeleteAccountRequest = DeleteAccountRequestSchema.parse({ confirmation });
      const result: AccountDeletionResult =
        await getAccountDeletionService().deleteAccount(request);

      if (!result.success) {
        throw result.errors[0] ?? new Error(accountDeletionErrorMessages.delete);
      }
      if (result.data === undefined || result.data.success !== true) {
        throw new Error(accountDeletionErrorMessages.invalidResponse);
      }

      window.location.replace(authRoutePaths.signIn);
    } catch (deletionError: unknown) {
      const failure: SuccessDataAny = handleError(deletionError);
      getLoggerService().report('account-deletion.deleteAccount', failure);

      if (isMounted.current) {
        const isSessionStale: boolean =
          failure.errors[0]?.status === accountDeletionStaleSessionStatus;
        setRequiresFreshSignIn(isSessionStale);
        setError(
          isSessionStale
            ? null
            : (failure.errors[0]?.message ?? accountDeletionErrorMessages.delete),
        );
      }
    } finally {
      isRequestInProgress.current = false;

      if (isMounted.current) {
        setIsDeleting(false);
      }
    }
  }, []);

  const signInAgain = useCallback(async (): Promise<void> => {
    setIsSigningOut(true);
    setError(null);

    const result: SuccessDataAny<SignOutData> = await signOut();
    const errorMessage: string | null = getAuthOperationErrorMessage(
      result,
      accountDeletionErrorMessages.signOut,
    );

    if (errorMessage === null) {
      window.location.replace(authRoutePaths.signIn);
      return;
    }

    if (isMounted.current) {
      setError(errorMessage);
      setIsSigningOut(false);
    }
  }, [signOut]);

  return useMemo<UseAccountDeletionResult>(
    () => ({
      error,
      isDeleting,
      isSigningOut,
      requiresFreshSignIn,
      deleteAccount,
      signInAgain,
    }),
    [deleteAccount, error, isDeleting, isSigningOut, requiresFreshSignIn, signInAgain],
  );
};
