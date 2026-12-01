'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateGardenGiftPaymentRequestSchema,
  type CreateGardenGiftPaymentRequest,
} from '@kk-garden/shared/schemas';
import { Gift } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { GiftErrorChip } from '@/components/gift-payment/GiftErrorChip/GiftErrorChip';
import { CircleButton } from '@/components/ui/circle-button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { giftRecipientFormClassNames as classNames } from './gift-recipient-form.styles';
import { presentViewTexts as texts } from '../texts';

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
  const handleCreateGiftPayment: SubmitHandler<CreateGardenGiftPaymentRequest> = onSubmit;
  const submitForm = useMemo(
    () => handleSubmit(handleCreateGiftPayment),
    [handleCreateGiftPayment, handleSubmit],
  );

  return (
    <form aria-busy={isCreating} className={classNames.form} noValidate onSubmit={submitForm}>
      <div className={classNames.inputRow}>
        <Input
          {...register('recipientEmail')}
          aria-label={texts.recipientEmailLabel}
          aria-describedby={emailError ? 'gift-recipient-email-error' : undefined}
          aria-invalid={emailError !== undefined}
          autoComplete="email"
          className={classNames.input}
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
      {emailError ? <GiftErrorChip id="gift-recipient-email-error" message={emailError} /> : null}
    </form>
  );
};
