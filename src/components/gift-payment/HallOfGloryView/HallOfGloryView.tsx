'use client';

import type { GardenGiftHistoryItem } from '@kk-garden/shared/schemas';
import { ArrowLeft, RefreshCw, Trophy } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { useGiftHistory } from '@/features/gift-payment/hooks/use-gift-history';
import { hallOfGloryViewClassNames as classNames } from './hall-of-glory-view.styles';
import { hallOfGloryTexts as texts } from './texts';

const dateFormatter: Intl.DateTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const getPaymentStatusText = (state: GardenGiftHistoryItem['state']): string => {
  switch (state) {
    case 'pending':
      return texts.paymentPending;
    case 'paid':
      return texts.paymentPaid;
    case 'failed':
      return texts.paymentFailed;
    case 'refunded':
      return texts.paymentRefunded;
  }
};

const getPaymentStatusClassName = (state: GardenGiftHistoryItem['state']): string => {
  switch (state) {
    case 'paid':
      return classNames.paidBadge;
    case 'pending':
      return classNames.pendingBadge;
    case 'failed':
    case 'refunded':
      return classNames.inactiveBadge;
  }
};

const getInvitationStatusText = (
  status: GardenGiftHistoryItem['invitationEmailStatus'],
): string => {
  switch (status) {
    case 'not_sent':
      return texts.invitationNotSent;
    case 'sent':
      return texts.invitationSent;
    case 'failed':
      return texts.invitationFailed;
    case 'not_required':
      return texts.invitationNotRequired;
  }
};

export const HallOfGloryView = (): ReactNode => {
  const { error, history, isLoading, isLoadingMore, loadHistory, loadMore } = useGiftHistory();
  const isInitialLoading: boolean = useMemo(
    (): boolean => isLoading && history === null,
    [history, isLoading],
  );
  const handleRefresh = useCallback((): void => {
    void loadHistory();
  }, [loadHistory]);
  const handleLoadMore = useCallback((): void => {
    void loadMore();
  }, [loadMore]);

  return (
    <main className={classNames.main}>
      <section aria-labelledby="hall-of-glory-title" className={classNames.section}>
        <header className={classNames.header}>
          <div className={classNames.heading}>
            <h1 className={classNames.title} id="hall-of-glory-title">
              <Trophy aria-hidden="true" className={classNames.icon} />
              {texts.title}
            </h1>
            <p className={classNames.description}>{texts.description}</p>
          </div>
          <div className={classNames.actions}>
            <Button
              aria-label={texts.refresh}
              disabled={isLoading || isLoadingMore}
              onClick={handleRefresh}
              size="icon"
              type="button"
              variant="outline"
            >
              {isLoading ? (
                <Spinner aria-hidden="true" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
            </Button>
            <Button
              nativeButton={false}
              render={<Link href={giftPaymentRoutePaths.present} />}
              variant="outline"
            >
              <ArrowLeft aria-hidden="true" />
              {texts.back}
            </Button>
          </div>
        </header>

        {error !== null ? (
          <div className={classNames.error} role="alert">
            <p className={classNames.errorText}>{error}</p>
            {history === null ? (
              <Button className="mt-3" onClick={handleRefresh} type="button" variant="outline">
                {texts.retry}
              </Button>
            ) : null}
          </div>
        ) : null}

        {isInitialLoading ? (
          <p aria-live="polite" className={classNames.loading} role="status">
            <Spinner aria-hidden="true" />
            {texts.loading}
          </p>
        ) : null}

        {history !== null ? (
          history.items.length === 0 ? (
            <p className={classNames.empty}>{texts.empty}</p>
          ) : (
            <>
              <ol className={classNames.list}>
                {history.items.map((gift): ReactNode => (
                  <li key={gift.paymentId}>
                    <article
                      aria-label={`${texts.recipient}: ${gift.recipientEmail}`}
                      className={classNames.item}
                    >
                      <div className={classNames.itemHeader}>
                        <div>
                          <p className={classNames.recipientLabel}>{texts.recipient}</p>
                          <h2 className={classNames.recipientEmail}>{gift.recipientEmail}</h2>
                        </div>
                        <div className={classNames.badges}>
                          <span
                            className={`${classNames.badge} ${getPaymentStatusClassName(gift.state)}`}
                          >
                            {getPaymentStatusText(gift.state)}
                          </span>
                          <span className={`${classNames.badge} ${classNames.invitationBadge}`}>
                            {getInvitationStatusText(gift.invitationEmailStatus)}
                          </span>
                        </div>
                      </div>
                      <div className={classNames.details}>
                        <span>
                          {texts.created}: {dateFormatter.format(new Date(gift.createdAt))}
                        </span>
                        {gift.paidAt !== null ? (
                          <span>
                            {texts.paid}: {dateFormatter.format(new Date(gift.paidAt))}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
              {history.hasNextPage ? (
                <Button
                  className={classNames.loadMore}
                  disabled={isLoadingMore || isLoading}
                  onClick={handleLoadMore}
                  type="button"
                  variant="outline"
                >
                  {isLoadingMore ? <Spinner aria-hidden="true" /> : null}
                  {isLoadingMore ? texts.loadingMore : texts.loadMore}
                </Button>
              ) : null}
            </>
          )
        ) : null}
      </section>
    </main>
  );
};
