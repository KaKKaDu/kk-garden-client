'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateGardenGiftPaymentRequestSchema,
  type CreateGardenGiftPaymentRequest,
} from '@kk-garden/shared/schemas';
import { Gift } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { TextInput } from '@/components/text-input/TextInput/TextInput';
import { CircleButton } from '@/components/ui/circle-button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { GiftErrorChip } from '../GiftErrorChip/GiftErrorChip';
import { presentViewTexts as texts } from '../texts';
import { giftRecipientFormClassNames as classNames } from './gift-recipient-form.styles';

type GiftRecipientFormProps = {
  hasGiftPayment: boolean;
  isCreating: boolean;
  onSubmit: (request: CreateGardenGiftPaymentRequest) => Promise<void>;
};

export const GiftRecipientForm = ({
  hasGiftPayment,
  isCreating,
  onSubmit,
}: GiftRecipientFormProps): ReactNode => {
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<CreateGardenGiftPaymentRequest>({
    defaultValues: { recipientEmail: '' },
    mode: 'onSubmit',
    resolver: zodResolver(CreateGardenGiftPaymentRequestSchema),
  });
  const emailError: string | undefined = useMemo(
    (): string | undefined => errors.recipientEmail?.message,
    [errors.recipientEmail?.message],
  );
  const emailDescriptionIds: string = useMemo(
    (): string =>
      emailError
        ? 'gift-recipient-email-notice gift-recipient-email-error'
        : 'gift-recipient-email-notice',
    [emailError],
  );
  const handleCreateGiftPayment: SubmitHandler<CreateGardenGiftPaymentRequest> = onSubmit;
  const submitForm = useMemo(
    () => handleSubmit(handleCreateGiftPayment),
    [handleCreateGiftPayment, handleSubmit],
  );

  return (
    <form aria-busy={isCreating} noValidate onSubmit={submitForm}>
      <div className={classNames.inputRow}>
        <TextInput
          {...register('recipientEmail')}
          aria-label={texts.recipientEmailLabel}
          aria-describedby={emailDescriptionIds}
          aria-invalid={emailError !== undefined}
          autoComplete="email"
          disabled={isCreating || hasGiftPayment}
          id="gift-recipient-email"
          placeholder={texts.recipientEmailPlaceholder}
          type="email"
        />
        {!hasGiftPayment ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <CircleButton
                  aria-label={texts.title}
                  className={classNames.submitButton}
                  disabled={isCreating}
                  type="submit"
                />
              }
            >
              {isCreating ? (
                <Spinner className={classNames.loadingIcon} aria-hidden="true" />
              ) : (
                <Gift aria-hidden="true" className={classNames.submitIcon} />
              )}
            </TooltipTrigger>
            <TooltipContent>{texts.title}</TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      <p className={classNames.notice} id="gift-recipient-email-notice">
        {texts.payerEmailNotice}
      </p>
      {emailError ? <GiftErrorChip id="gift-recipient-email-error" message={emailError} /> : null}
    </form>
  );
};
