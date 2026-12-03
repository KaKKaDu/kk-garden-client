'use client';

import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { GiftErrorChip } from '@/components/gift-payment/GiftErrorChip/GiftErrorChip';
import { GiftCheckoutPanel } from './GiftCheckoutPanel/GiftCheckoutPanel';
import { HallOfGloryRedirect } from './HallOfGloryRedirect/HallOfGloryRedirect';
import { GiftRecipientForm } from './GiftRecipientForm/GiftRecipientForm';
import { useGiftCheckout } from '@/features/gift-payment/hooks/use-gift-checkout';
import { presentViewClassNames as classNames } from './present-view.styles';

export const PresentView = (): ReactNode => {
  const {
    error,
    giftPayment,
    isConfirming,
    isCreating,
    isRetrying,
    recipientEmail,
    confirmGiftPayment,
    createGiftPayment,
    retryGiftInvitation,
  } = useGiftCheckout();
  const hasGiftPayment: boolean = useMemo((): boolean => giftPayment !== null, [giftPayment]);
  const handleConfirmGiftPayment = useCallback((): void => {
    void confirmGiftPayment();
  }, [confirmGiftPayment]);
  const handleRetryGiftInvitation = useCallback((): void => {
    void retryGiftInvitation();
  }, [retryGiftInvitation]);
  const visibleGiftPayment: GardenPaymentResponse | null = useMemo(
    (): GardenPaymentResponse | null => (recipientEmail === null ? null : giftPayment),
    [giftPayment, recipientEmail],
  );

  return (
    <main className={classNames.main}>
      <HallOfGloryRedirect />
      <section className={classNames.section}>
        <GiftRecipientForm
          hasGiftPayment={hasGiftPayment}
          isCreating={isCreating}
          onSubmit={createGiftPayment}
        />
        {error ? <GiftErrorChip id="gift-payment-error" message={error} /> : null}
        {visibleGiftPayment !== null && recipientEmail !== null ? (
          <GiftCheckoutPanel
            giftPayment={visibleGiftPayment}
            isConfirming={isConfirming}
            isRetrying={isRetrying}
            onConfirm={handleConfirmGiftPayment}
            onRetry={handleRetryGiftInvitation}
            recipientEmail={recipientEmail}
          />
        ) : null}
      </section>
    </main>
  );
};
