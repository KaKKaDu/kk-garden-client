'use client';

import type { SuccessDataAny } from '@kk-garden/shared/errors';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAuthOperationErrorCode } from '@/features/auth/utils/auth-result.utils';
import { getAuthService } from '@/services/auth/auth.container';
import type {
  AddPasskeyData,
  ClientPasskey,
  PasskeyListData,
  SignOutData,
} from '@/services/auth/auth.types';
import { getLoggerService } from '@/services/logger/logger.container';
import {
  passkeyAlreadyAddedErrorCode,
  passkeyCancelledErrorCodes,
  passkeyStaleSessionStatus,
} from '../passkey-settings.constants';
import { usePasskeysTexts as texts } from './texts';

export type PasskeyFeedback = {
  kind: 'error' | 'success';
  message: string;
};

type UsePasskeysResult = {
  passkeys: ClientPasskey[];
  feedback: PasskeyFeedback | null;
  isLoading: boolean;
  isAdding: boolean;
  isSigningOut: boolean;
  isBusy: boolean;
  busyPasskeyId: string | null;
  requiresFreshSignIn: boolean;
  addPasskey: () => Promise<void>;
  renamePasskey: (id: string, name: string) => Promise<boolean>;
  deletePasskey: (id: string) => Promise<void>;
  signInAgain: () => Promise<void>;
};

export const usePasskeys = (): UsePasskeysResult => {
  const { signOut } = useAuth();
  const [passkeys, setPasskeys] = useState<ClientPasskey[]>([]);
  const [feedback, setFeedback] = useState<PasskeyFeedback | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);
  const [busyPasskeyId, setBusyPasskeyId] = useState<string | null>(null);
  const [requiresFreshSignIn, setRequiresFreshSignIn] = useState<boolean>(false);
  const isMounted = useRef<boolean>(false);

  const applyPasskeyList = useCallback((result: SuccessDataAny<PasskeyListData>): void => {
    if (!isMounted.current) {
      return;
    }

    if (!result.success || result.data === undefined) {
      getLoggerService().report('auth.listPasskeys', result);
      setFeedback({ kind: 'error', message: texts.load });
    } else {
      setPasskeys(result.data);
    }

    setIsLoading(false);
  }, []);

  const reloadPasskeys = useCallback(async (): Promise<void> => {
    applyPasskeyList(await getAuthService().listPasskeys());
  }, [applyPasskeyList]);

  useEffect((): (() => void) => {
    isMounted.current = true;
    void getAuthService().listPasskeys().then(applyPasskeyList);

    return (): void => {
      isMounted.current = false;
    };
  }, [applyPasskeyList]);

  const reportFailure = useCallback(
    (scope: string, result: SuccessDataAny, fallbackMessage: string): void => {
      getLoggerService().report(scope, result);

      if (!isMounted.current || result.success) {
        return;
      }

      const isSessionStale: boolean = result.errors[0]?.status === passkeyStaleSessionStatus;
      setRequiresFreshSignIn(isSessionStale);
      setFeedback(isSessionStale ? null : { kind: 'error', message: fallbackMessage });
    },
    [],
  );

  const addPasskey = useCallback(async (): Promise<void> => {
    setIsAdding(true);
    setFeedback(null);

    const result: SuccessDataAny<AddPasskeyData> = await getAuthService().addPasskey();

    if (result.success) {
      await reloadPasskeys();
      if (isMounted.current) {
        setFeedback({ kind: 'success', message: texts.added });
      }
    } else {
      getLoggerService().report('auth.addPasskey', result);
      const errorCode: string | null = getAuthOperationErrorCode(result);
      const isCancelled: boolean = passkeyCancelledErrorCodes.some(
        (cancelledCode: string): boolean => cancelledCode === errorCode,
      );
      const isAlreadyAdded: boolean = errorCode === passkeyAlreadyAddedErrorCode;

      if (isMounted.current) {
        setFeedback({
          kind: 'error',
          message: isCancelled
            ? texts.addCancelled
            : isAlreadyAdded
              ? texts.alreadyAdded
              : texts.add,
        });
      }
    }

    if (isMounted.current) {
      setIsAdding(false);
    }
  }, [reloadPasskeys]);

  const renamePasskey = useCallback(
    async (id: string, name: string): Promise<boolean> => {
      setBusyPasskeyId(id);
      setFeedback(null);
      setRequiresFreshSignIn(false);

      const result: SuccessDataAny = await getAuthService().renamePasskey(id, name);

      if (result.success) {
        await reloadPasskeys();
        if (isMounted.current) {
          setFeedback({ kind: 'success', message: texts.renamed });
        }
      } else {
        reportFailure('auth.renamePasskey', result, texts.rename);
      }

      if (isMounted.current) {
        setBusyPasskeyId(null);
      }

      return result.success;
    },
    [reloadPasskeys, reportFailure],
  );

  const deletePasskey = useCallback(
    async (id: string): Promise<void> => {
      setBusyPasskeyId(id);
      setFeedback(null);
      setRequiresFreshSignIn(false);

      const result: SuccessDataAny = await getAuthService().deletePasskey(id);

      if (result.success) {
        await reloadPasskeys();
        if (isMounted.current) {
          setFeedback({ kind: 'success', message: texts.removed });
        }
      } else {
        reportFailure('auth.deletePasskey', result, texts.remove);
      }

      if (isMounted.current) {
        setBusyPasskeyId(null);
      }
    },
    [reloadPasskeys, reportFailure],
  );

  const signInAgain = useCallback(async (): Promise<void> => {
    setIsSigningOut(true);
    setFeedback(null);

    const result: SuccessDataAny<SignOutData> = await signOut();

    if (result.success) {
      window.location.replace(authRoutePaths.signIn);
      return;
    }

    getLoggerService().report('auth.signOut', result);

    if (isMounted.current) {
      setFeedback({ kind: 'error', message: texts.signOut });
      setIsSigningOut(false);
    }
  }, [signOut]);

  const isBusy: boolean = useMemo(
    (): boolean => isLoading || isAdding || isSigningOut || busyPasskeyId !== null,
    [busyPasskeyId, isAdding, isLoading, isSigningOut],
  );

  return useMemo<UsePasskeysResult>(
    () => ({
      passkeys,
      feedback,
      isLoading,
      isAdding,
      isSigningOut,
      isBusy,
      busyPasskeyId,
      requiresFreshSignIn,
      addPasskey,
      renamePasskey,
      deletePasskey,
      signInAgain,
    }),
    [
      addPasskey,
      busyPasskeyId,
      deletePasskey,
      feedback,
      isAdding,
      isBusy,
      isLoading,
      isSigningOut,
      passkeys,
      renamePasskey,
      requiresFreshSignIn,
      signInAgain,
    ],
  );
};
