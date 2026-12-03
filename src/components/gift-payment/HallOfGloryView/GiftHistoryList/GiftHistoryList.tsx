import type { GardenGiftHistoryItem, GardenGiftHistoryResponse } from '@kk-garden/shared/schemas';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { GiftHistoryItem } from '../GiftHistoryItem/GiftHistoryItem';
import { giftHistoryListClassNames as classNames } from './gift-history-list.styles';
import { giftHistoryListTexts as texts } from './texts';

export type GiftHistoryListProps = {
  history: GardenGiftHistoryResponse;
  isLoading: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
};

export const GiftHistoryList = ({
  history,
  isLoading,
  isLoadingMore,
  onLoadMore,
}: GiftHistoryListProps): ReactNode => {
  return (
    <>
      {history.items.length === 0 ? (
        <p className={classNames.empty}>{texts.empty}</p>
      ) : (
        <ol className={classNames.list}>
          {history.items.map((gift: GardenGiftHistoryItem): ReactNode => (
            <GiftHistoryItem gift={gift} key={gift.paymentId} />
          ))}
        </ol>
      )}
      {history.hasNextPage ? (
        <Button
          className={classNames.loadMore}
          disabled={isLoadingMore || isLoading}
          onClick={onLoadMore}
          type="button"
          variant="outline"
        >
          {isLoadingMore ? <Spinner aria-hidden="true" /> : null}
          {isLoadingMore ? texts.loadingMore : texts.loadMore}
        </Button>
      ) : null}
    </>
  );
};
