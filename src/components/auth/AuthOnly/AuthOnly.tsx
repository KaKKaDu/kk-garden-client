'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useInitialSessionPending } from '@/features/auth/hooks/use-initial-session-pending';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import type { AuthGuardProps } from '@/features/auth/types/auth-guard.types';
import { AuthGuardPending } from '../AuthGuardPending/AuthGuardPending';

export const AuthOnly = ({ children, strict = false }: AuthGuardProps): ReactNode => {
  const router = useRouter();
  const { isAuthenticated, isPending } = useAuth();
  const isInitialSessionPending: boolean = useInitialSessionPending(isPending);
  const shouldRedirect: boolean = useMemo(
    (): boolean => strict && !isPending && !isAuthenticated,
    [isAuthenticated, isPending, strict],
  );

  useEffect((): void => {
    if (shouldRedirect) {
      router.replace(authRoutePaths.signIn);
    }
  }, [router, shouldRedirect]);

  if (isInitialSessionPending) {
    return <AuthGuardPending />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
};
