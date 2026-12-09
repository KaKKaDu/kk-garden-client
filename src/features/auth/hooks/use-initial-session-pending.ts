'use client';

import { useMemo, useState } from 'react';

export const useInitialSessionPending = (isPending: boolean): boolean => {
  const [hasSessionSettled, setHasSessionSettled] = useState<boolean>(!isPending);

  if (!isPending && !hasSessionSettled) {
    setHasSessionSettled(true);
  }

  return useMemo((): boolean => isPending && !hasSessionSettled, [hasSessionSettled, isPending]);
};
