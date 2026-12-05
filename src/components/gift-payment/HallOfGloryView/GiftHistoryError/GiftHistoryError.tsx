import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { giftHistoryErrorClassNames as classNames } from './gift-history-error.styles';
import { giftHistoryErrorTexts as texts } from './texts';

export type GiftHistoryErrorProps = {
  error: string;
  showRetry: boolean;
  onRetry: () => void;
};

export const GiftHistoryError = ({
  error,
  showRetry,
  onRetry,
}: GiftHistoryErrorProps): ReactNode => {
  return (
    <div className={classNames.error} role="alert">
      <p className={classNames.errorText}>{error}</p>
      {showRetry ? (
        <Button
          className={classNames.retryButton}
          onClick={onRetry}
          type="button"
          variant="outline"
        >
          {texts.retry}
        </Button>
      ) : null}
    </div>
  );
};
