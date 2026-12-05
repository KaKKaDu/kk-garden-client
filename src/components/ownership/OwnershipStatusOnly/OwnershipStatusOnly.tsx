'use client';

import { useMemo, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { OwnershipStatus } from '@/features/ownership/constants/ownership-status.constants';
import { useOwnershipStore } from '@/features/ownership/store/ownership.store';

type OwnershipStatusOnlyProps = {
  children: ReactNode;
  status: OwnershipStatus;
};

export const OwnershipStatusOnly = ({ children, status }: OwnershipStatusOnlyProps): ReactNode => {
  const { user } = useAuth();
  const storedStatus = useOwnershipStore((state) => state.status);
  const storedUserId = useOwnershipStore((state) => state.userId);
  const hasStatus: boolean = useMemo(
    (): boolean => storedStatus === status && storedUserId === user?.id,
    [status, storedStatus, storedUserId, user?.id],
  );

  return hasStatus ? children : null;
};
