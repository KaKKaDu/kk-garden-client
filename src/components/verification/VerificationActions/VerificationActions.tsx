'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { verificationActionsClassNames as classNames } from './verification-actions.styles';
import { verificationActionsTexts as texts } from './texts';

type VerificationActionsProps = {
  canRunCheck: boolean;
  error: string | null;
  isAuthPending: boolean;
  isChecking: boolean;
  isRunCheckDisabled: boolean;
  onRunCheck: () => void;
  runButtonText: string;
};

export const VerificationActions = ({
  canRunCheck,
  error,
  isAuthPending,
  isChecking,
  isRunCheckDisabled,
  onRunCheck,
  runButtonText,
}: VerificationActionsProps): ReactNode => (
  <>
    <div className={classNames.actionArea}>
      <Button
        className={classNames.checkButton}
        disabled={isRunCheckDisabled}
        onClick={onRunCheck}
        size="lg"
        type="button"
      >
        {isChecking ? <Spinner aria-hidden="true" /> : null}
        {runButtonText}
      </Button>
      {isAuthPending ? (
        <p aria-live="polite" className={classNames.accountStatus} role="status">
          <Spinner aria-hidden="true" />
          {texts.loadingAccount}
        </p>
      ) : null}
      {!isAuthPending && !canRunCheck ? (
        <p className={classNames.error} role="alert">
          {texts.accountUnavailable}
        </p>
      ) : null}
    </div>
    {error !== null ? (
      <div className={classNames.errorPanel} role="alert">
        <p>{error}</p>
      </div>
    ) : null}
  </>
);
