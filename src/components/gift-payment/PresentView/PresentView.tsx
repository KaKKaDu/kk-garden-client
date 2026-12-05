'use client';

import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import { useCallback, useMemo, type ReactNode } from 'react';
import { GiftCheckoutPanel } from './GiftCheckoutPanel/GiftCheckoutPanel';
import { GiftErrorChip } from './GiftErrorChip/GiftErrorChip';
import { GiftRecipientForm } from './GiftRecipientForm/GiftRecipientForm';
import { HallOfGloryRedirect } from './HallOfGloryRedirect/HallOfGloryRedirect';
import { presentViewClassNames as classNames } from './present-view.styles';
import { useGiftCheckout } from './use-gift-checkout/use-gift-checkout';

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
