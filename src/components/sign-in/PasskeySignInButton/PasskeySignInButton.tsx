'use client';

import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAuthOperationErrorMessage } from '@/features/auth/utils/auth-result.utils';
import { passkeySignInButtonClassNames as classNames } from './passkey-sign-in-button.styles';
import { passkeySignInTexts as texts } from './texts';

type PasskeySignInButtonProps = {
  onErrorChange: (message: string | null) => void;
};

export const PasskeySignInButton = ({ onErrorChange }: PasskeySignInButtonProps): ReactNode => {
  const { signInWithPasskey } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const buttonLabel: string = useMemo(
    (): string => (isSubmitting ? texts.pending : texts.label),
    [isSubmitting],
  );

  const handleSignIn = useCallback(async (): Promise<void> => {
    setIsSubmitting(true);
    onErrorChange(null);

    const result = await signInWithPasskey();
    const errorMessage: string | null = getAuthOperationErrorMessage(result, texts.error);

    setIsSubmitting(false);
    onErrorChange(errorMessage);
  }, [onErrorChange, signInWithPasskey]);

  return (
    <Button
      className={classNames.button}
      disabled={isSubmitting}
      onClick={handleSignIn}
      type="button"
      variant="outline"
    >
      {isSubmitting ? <Spinner aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
      {buttonLabel}
    </Button>
  );
};
