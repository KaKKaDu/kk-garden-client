import type { ReactNode } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CircleButton } from '@/components/ui/circle-button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
      <Tooltip>
        <TooltipTrigger
          render={
            <CircleButton
              aria-label={texts.back}
              className={classNames.backButton}
              nativeButton={false}
              render={<Link href={giftPaymentRoutePaths.present} />}
            />
          }
        >
          <ArrowLeft aria-hidden="true" className={classNames.backIcon} />
        </TooltipTrigger>
        <TooltipContent>{texts.back}</TooltipContent>
      </Tooltip>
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
    </header>
  );
};
