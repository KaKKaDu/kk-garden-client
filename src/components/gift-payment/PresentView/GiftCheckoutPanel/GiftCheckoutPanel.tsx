'use client';

import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import { AlertTriangle, Check, Clock, Gift, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { PixelRibbon } from '@/components/pixel-ribbon/PixelRibbon/PixelRibbon';
import { CircleButton } from '@/components/ui/circle-button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { giftCheckoutPanelClassNames as classNames } from './gift-checkout-panel.styles';
import { presentViewTexts as texts } from '../texts';

type GiftCheckoutPanelProps = {
  giftPayment: GardenPaymentResponse;
  isConfirming: boolean;
  isRetrying: boolean;
  onConfirm: () => void;
  onRetry: () => void;
  recipientEmail: string;
};

export const GiftCheckoutPanel = ({
  giftPayment,
  isConfirming,
  isRetrying,
  onConfirm,
  onRetry,
  recipientEmail,
}: GiftCheckoutPanelProps): ReactNode => {
  const giftPaymentStatus: string = useMemo((): string => {
    if (giftPayment.payment.state === 'pending') {
      return giftPayment.mockConfirmationEnabled ? texts.pendingStatus : texts.unavailableStatus;
    }

    if (giftPayment.payment.state === 'paid') {
      return giftPayment.payment.invitationEmailStatus === 'sent'
        ? texts.deliveredStatus
        : texts.invitationFailedStatus;
    }

    return texts.unavailableStatus;
  }, [giftPayment]);
  const canConfirmGiftPayment: boolean = useMemo(
    (): boolean => giftPayment.payment.state === 'pending' && giftPayment.mockConfirmationEnabled,
    [giftPayment],
  );
  const canRetryInvitation: boolean = useMemo(
    (): boolean =>
      giftPayment.payment.state === 'paid' && giftPayment.payment.invitationEmailStatus !== 'sent',
    [giftPayment],
  );
  const giftStatusIcon: ReactNode = useMemo((): ReactNode => {
    if (giftPayment.payment.state === 'pending' && giftPayment.mockConfirmationEnabled) {
      return <Clock aria-hidden="true" className={classNames.statusIcon} />;
    }
    if (
      giftPayment.payment.state === 'paid' &&
      giftPayment.payment.invitationEmailStatus === 'sent'
    ) {
      return <Check aria-hidden="true" className={classNames.statusIcon} />;
    }

    return <AlertTriangle aria-hidden="true" className={classNames.statusIcon} />;
  }, [giftPayment]);

  return (
    <section className={classNames.panel}>
      <span aria-hidden="true" className={classNames.ribbon}>
        <PixelRibbon />
      </span>
      <span aria-hidden="true" className={classNames.glow} />
      <div className={classNames.content}>
        <p className={classNames.email}>{recipientEmail}</p>
        <div className={classNames.actions}>
          <span aria-label={giftPaymentStatus} aria-live="polite" role="status">
            {giftStatusIcon}
          </span>
          {canConfirmGiftPayment ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <CircleButton
                    aria-label={texts.confirmMockPayment}
                    className={classNames.actionButton}
                    disabled={isConfirming || isRetrying}
                    onClick={onConfirm}
                    type="button"
                  />
                }
              >
                {isConfirming ? (
                  <Spinner className={classNames.loadingIcon} aria-hidden="true" />
                ) : (
                  <Gift aria-hidden="true" className={classNames.actionIcon} />
                )}
              </TooltipTrigger>
              <TooltipContent>{texts.confirmMockPayment}</TooltipContent>
            </Tooltip>
          ) : null}
          {canRetryInvitation ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <CircleButton
                    aria-label={texts.retryGiftInvitation}
                    className={classNames.actionButton}
                    disabled={isConfirming || isRetrying}
                    onClick={onRetry}
                    type="button"
                  />
                }
              >
                {isRetrying ? (
                  <Spinner className={classNames.loadingIcon} aria-hidden="true" />
                ) : (
                  <RotateCw aria-hidden="true" className={classNames.actionIcon} />
                )}
              </TooltipTrigger>
              <TooltipContent>{texts.retryGiftInvitation}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>
    </section>
  );
};
