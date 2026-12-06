'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useOwnershipStore } from '@/features/ownership/store/ownership.store';
import { ownershipCheckErrorClassNames as classNames } from './ownership-check-error.styles';
import { ownershipCheckErrorTexts as texts } from './texts';

export const OwnershipCheckError = (): ReactNode => {
  const error: string | null = useOwnershipStore((state) => state.error);
  const retryCheck: () => void = useOwnershipStore((state) => state.retryCheck);

  return (
    <div className={classNames.alert} role="alert">
      <p>{error}</p>
      <Button onClick={retryCheck} type="button" variant="outline">
        {texts.retry}
      </Button>
    </div>
  );
};
