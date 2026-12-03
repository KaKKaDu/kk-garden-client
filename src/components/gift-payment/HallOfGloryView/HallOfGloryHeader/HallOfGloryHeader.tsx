import type { ReactNode } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { hallOfGloryHeaderClassNames as classNames } from './hall-of-glory-header.styles';
import { hallOfGloryHeaderTexts as texts } from './texts';

export type HallOfGloryHeaderProps = {
  isLoading: boolean;
  isLoadingMore: boolean;
  onRefresh: () => void;
};

export const HallOfGloryHeader = ({
  isLoading,
  isLoadingMore,
  onRefresh,
}: HallOfGloryHeaderProps): ReactNode => {
  return (
    <header className={classNames.header}>
      <Button
        aria-label={texts.refresh}
        disabled={isLoading || isLoadingMore}
        onClick={onRefresh}
        size="icon"
        type="button"
        variant="outline"
      >
        {isLoading ? <Spinner aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
      </Button>
      <Button
        nativeButton={false}
        render={<Link href={giftPaymentRoutePaths.present} />}
        variant="outline"
      >
        <ArrowLeft aria-hidden="true" />
        {texts.back}
      </Button>
    </header>
  );
};
