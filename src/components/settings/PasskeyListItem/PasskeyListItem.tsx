'use client';

import { Check, KeyRound, Pencil, Trash2, X } from 'lucide-react';
import {
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { TextInput } from '@/components/text-input/TextInput/TextInput';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getPasskeyDisplayName } from '@/features/auth/utils/passkey-display.utils';
import type { ClientPasskey } from '@/services/auth/auth.types';
import { passkeyNameMaxLength } from '../PasskeySettings/passkey-settings.constants';
import {
  getPasskeyListItemClassName,
  passkeyListItemClassNames as classNames,
} from './passkey-list-item.styles';
import { passkeyListItemTexts as texts } from './texts';

type PasskeyListItemMode = 'view' | 'rename' | 'confirm-removal';

type PasskeyListItemProps = {
  passkey: ClientPasskey;
  isBusy: boolean;
  isPending: boolean;
  onRename: (id: string, name: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<void>;
};

export const PasskeyListItem = ({
  passkey,
  isBusy,
  isPending,
  onRename,
  onRemove,
}: PasskeyListItemProps): ReactNode => {
  const [mode, setMode] = useState<PasskeyListItemMode>('view');
  const [draftName, setDraftName] = useState<string>('');
  const displayName: string = useMemo(
    (): string => getPasskeyDisplayName(passkey, texts.fallbackName),
    [passkey],
  );
  const trimmedDraftName: string = useMemo((): string => draftName.trim(), [draftName]);
  const canSaveName: boolean = useMemo(
    (): boolean => trimmedDraftName.length > 0 && trimmedDraftName !== displayName && !isBusy,
    [displayName, isBusy, trimmedDraftName],
  );
  const itemClassName: string = useMemo(
    (): string => getPasskeyListItemClassName(mode === 'confirm-removal'),
    [mode],
  );
  const renameLabel: string = useMemo((): string => texts.rename(displayName), [displayName]);
  const removeLabel: string = useMemo((): string => texts.remove(displayName), [displayName]);

  const handleStartRename = useCallback((): void => {
    setDraftName(displayName);
    setMode('rename');
  }, [displayName]);
  const handleShowView = useCallback((): void => setMode('view'), []);
  const handleConfirmRemoval = useCallback((): void => setMode('confirm-removal'), []);
  const handleDraftNameChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDraftName(event.currentTarget.value);
  }, []);
  const handleDraftNameKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      setMode('view');
    }
  }, []);
  const handleRenameSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();

      if (!canSaveName) {
        return;
      }

      const isRenamed: boolean = await onRename(passkey.id, trimmedDraftName);

      if (isRenamed) {
        setMode('view');
      }
    },
    [canSaveName, onRename, passkey.id, trimmedDraftName],
  );
  const handleRemove = useCallback(async (): Promise<void> => {
    await onRemove(passkey.id);
  }, [onRemove, passkey.id]);

  return (
    <li aria-busy={isPending} className={itemClassName}>
      {mode === 'rename' ? (
        <form className={classNames.form} onSubmit={handleRenameSubmit}>
          <TextInput
            aria-label={texts.nameLabel}
            autoFocus
            className={classNames.input}
            disabled={isBusy}
            maxLength={passkeyNameMaxLength}
            onChange={handleDraftNameChange}
            onKeyDown={handleDraftNameKeyDown}
            placeholder={texts.nameLabel}
            value={draftName}
          />
          <Button
            aria-label={texts.saveName}
            disabled={!canSaveName}
            size="icon-sm"
            type="submit"
            variant="ghost"
          >
            {isPending ? <Spinner aria-hidden="true" /> : <Check aria-hidden="true" />}
          </Button>
          <Button
            aria-label={texts.cancelRename}
            disabled={isPending}
            onClick={handleShowView}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <X aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <>
          <KeyRound aria-hidden="true" className={classNames.keyIcon} />
          <span className={classNames.name} title={displayName}>
            {displayName}
          </span>
          {mode === 'confirm-removal' ? (
            <div className={classNames.actions}>
              <Button
                disabled={isBusy}
                onClick={handleRemove}
                size="sm"
                type="button"
                variant="destructive"
              >
                {isPending ? <Spinner aria-hidden="true" /> : null}
                {texts.confirmRemove}
              </Button>
              <Button
                aria-label={texts.keep}
                disabled={isPending}
                onClick={handleShowView}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className={classNames.actions}>
              <Button
                aria-label={renameLabel}
                disabled={isBusy}
                onClick={handleStartRename}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <Pencil aria-hidden="true" />
              </Button>
              <Button
                aria-label={removeLabel}
                disabled={isBusy}
                onClick={handleConfirmRemoval}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          )}
        </>
      )}
    </li>
  );
};
