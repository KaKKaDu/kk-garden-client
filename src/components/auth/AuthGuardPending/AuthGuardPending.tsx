import type { ReactNode } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { authGuardPendingClassNames as classNames } from './auth-guard-pending.styles';

export const AuthGuardPending = (): ReactNode => (
  <div className={classNames.root}>
    <Spinner className={classNames.spinner} />
  </div>
);
