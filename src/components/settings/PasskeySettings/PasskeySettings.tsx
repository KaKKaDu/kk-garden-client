'use client';

import { CheckCircle2, CircleAlert, LogIn, Plus } from 'lucide-react';
import { useCallback, useMemo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { ClientPasskey } from '@/services/auth/auth.types';
import { PasskeyListItem } from '../PasskeyListItem/PasskeyListItem';
import {
  getPasskeyFeedbackClassName,
  passkeySettingsClassNames as classNames,
} from './passkey-settings.styles';
import { passkeySettingsTexts as texts } from './texts';
import { usePasskeys } from './use-passkeys/use-passkeys';

export const PasskeySettings = (): ReactNode => {
  const {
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
  } = usePasskeys();
  const hasPasskeys: boolean = useMemo((): boolean => passkeys.length > 0, [passkeys.length]);
  const feedbackClassName: string = useMemo(
    (): string => getPasskeyFeedbackClassName(feedback?.kind === 'error'),
    [feedback?.kind],
  );
  const handleAddPasskey = useCallback((): void => {
    void addPasskey();
  }, [addPasskey]);
  const handleSignInAgain = useCallback((): void => {
    void signInAgain();
  }, [signInAgain]);

  return (
    <section aria-labelledby="passkey-settings-title" className={classNames.section}>
      <h2 className={classNames.title} id="passkey-settings-title">
        {texts.title}
      </h2>
      {isLoading ? (
        <div className={classNames.loading}>
          <Spinner aria-label={texts.loading} />
        </div>
      ) : null}
      {!isLoading && hasPasskeys ? (
        <ul aria-label={texts.listLabel} className={classNames.list}>
          {passkeys.map((passkey: ClientPasskey): ReactNode => (
            <PasskeyListItem
              isBusy={isBusy}
              isPending={busyPasskeyId === passkey.id}
              key={passkey.id}
              onRemove={deletePasskey}
              onRename={renamePasskey}
              passkey={passkey}
            />
          ))}
        </ul>
      ) : null}
      {!isLoading && !hasPasskeys ? <p className={classNames.empty}>{texts.empty}</p> : null}
      {feedback !== null ? (
        <p className={feedbackClassName} role={feedback.kind === 'error' ? 'alert' : 'status'}>
          {feedback.kind === 'error' ? (
            <CircleAlert aria-hidden="true" className={classNames.feedbackIcon} />
          ) : (
            <CheckCircle2 aria-hidden="true" className={classNames.feedbackIcon} />
          )}
          {feedback.message}
        </p>
      ) : null}
      {requiresFreshSignIn ? (
        <div className={classNames.freshSignIn} role="alert">
          <p>{texts.freshSignInRule}</p>
          <Button
            className={classNames.signInAgainButton}
            disabled={isSigningOut}
            onClick={handleSignInAgain}
            size="sm"
            type="button"
            variant="outline"
          >
            {isSigningOut ? <Spinner aria-hidden="true" /> : <LogIn aria-hidden="true" />}
            {isSigningOut ? texts.signingOut : texts.signInAgain}
          </Button>
        </div>
      ) : null}
      <button
        className={classNames.addButton}
        disabled={isBusy}
        onClick={handleAddPasskey}
        type="button"
      >
        {isAdding ? (
          <Spinner aria-hidden="true" className={classNames.addIcon} />
        ) : (
          <Plus aria-hidden="true" className={classNames.addIcon} />
        )}
        {isAdding ? texts.addingPasskey : texts.addPasskey}
      </button>
    </section>
  );
};
