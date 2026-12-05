'use client';

import { Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
import { TextInput } from '@/components/text-input/TextInput/TextInput';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useAccountDeletion } from '@/features/account-deletion/hooks/use-account-deletion';
import { accountDeletionConfirmation } from '@/features/account-deletion/constants/account-deletion.constants';
import {
  accountDeletionDangerZoneClassNames as classNames,
  getConfirmationInputClassName,
} from './account-deletion-danger-zone.styles';
import { accountDeletionDangerZoneTexts as texts } from './texts';

export const AccountDeletionDangerZone = (): ReactNode => {
  const { error, isDeleting, deleteAccount } = useAccountDeletion();
  const [confirmation, setConfirmation] = useState<string>('');
  const isConfirmationValid: boolean = useMemo(
    (): boolean => confirmation === accountDeletionConfirmation,
    [confirmation],
  );
  const confirmationInputClassName: string = useMemo(
    (): string => getConfirmationInputClassName(confirmation.length > 0 && !isConfirmationValid),
    [confirmation.length, isConfirmationValid],
  );
  const handleConfirmationChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setConfirmation(event.currentTarget.value);
  }, []);
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>): void => {
      event.preventDefault();
      void deleteAccount(confirmation);
    },
    [confirmation, deleteAccount],
  );

  return (
    <section aria-labelledby="account-deletion-title" className={classNames.section}>
      <div className={classNames.heading}>
        <Trash2 aria-hidden="true" className={classNames.icon} />
        <h2 className={classNames.title} id="account-deletion-title">
          {texts.title}
        </h2>
      </div>
      <p className={classNames.description}>{texts.description}</p>
      <form aria-busy={isDeleting} className={classNames.form} onSubmit={handleSubmit}>
        <div className={classNames.field}>
          <label className={classNames.label} htmlFor="account-deletion-confirmation">
            {texts.confirmationLabel}
          </label>
          <TextInput
            aria-describedby="account-deletion-confirmation-hint"
            aria-invalid={confirmation.length > 0 && !isConfirmationValid}
            autoComplete="off"
            className={confirmationInputClassName}
            disabled={isDeleting}
            id="account-deletion-confirmation"
            onChange={handleConfirmationChange}
            placeholder={texts.confirmationPlaceholder}
            value={confirmation}
          />
          <p className={classNames.hint} id="account-deletion-confirmation-hint">
            {texts.confirmationHint}
          </p>
        </div>
        {error ? (
          <p className={classNames.error} role="alert">
            {error}
          </p>
        ) : null}
        <Button
          className={classNames.deleteButton}
          disabled={!isConfirmationValid || isDeleting}
          size="lg"
          type="submit"
          variant="destructive"
        >
          {isDeleting ? <Spinner aria-hidden="true" /> : <Trash2 aria-hidden="true" />}
          {isDeleting ? texts.deleting : texts.deleteAccount}
        </Button>
      </form>
    </section>
  );
};
