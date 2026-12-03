'use client';

import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { useGiftHistory } from '@/features/gift-payment/hooks/use-gift-history';
import { GiftHistoryError } from '../GiftHistoryError/GiftHistoryError';
import { GiftHistoryList } from '../GiftHistoryList/GiftHistoryList';
import { HallOfGloryHeader } from '../HallOfGloryHeader/HallOfGloryHeader';
import { hallOfGloryHeaderTexts } from '../HallOfGloryHeader/texts';
import { hallOfGloryViewClassNames as classNames } from './hall-of-glory-view.styles';
import { hallOfGloryTexts as texts } from './texts';

export const HallOfGloryView = (): ReactNode => {
  const { error, history, isLoading, isLoadingMore, loadHistory, loadMore } = useGiftHistory();
  const isInitialLoading: boolean = useMemo(
    (): boolean => isLoading && history === null,
    [history, isLoading],
  );
  const showRetry: boolean = useMemo((): boolean => history === null, [history]);
  const handleRefresh = useCallback((): void => {
    void loadHistory();
  }, [loadHistory]);
  const handleLoadMore = useCallback((): void => {
    void loadMore();
  }, [loadMore]);

  return (
    <main className={classNames.main}>
      <section aria-label={hallOfGloryHeaderTexts.sectionLabel} className={classNames.section}>
        <HallOfGloryHeader
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          onRefresh={handleRefresh}
        />

        {error !== null ? (
          <GiftHistoryError error={error} onRetry={handleRefresh} showRetry={showRetry} />
        ) : null}

        {isInitialLoading ? (
          <p aria-live="polite" className={classNames.loading} role="status">
            <Spinner aria-hidden="true" />
            {texts.loading}
          </p>
        ) : null}

        {history !== null ? (
          <GiftHistoryList
            history={history}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
          />
        ) : null}
      </section>
    </main>
  );
};
