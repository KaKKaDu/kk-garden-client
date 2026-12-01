'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Trophy } from 'lucide-react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { presentHeadingClassNames as classNames } from '../PresentHeading/present-heading.styles';
import { presentViewTexts as texts } from '../texts';

export const HallOfGloryButton = (): ReactNode => (
  <Tooltip>
    <TooltipTrigger
      render={
        <CircleButton
          aria-label={texts.hallOfGlory}
          nativeButton={false}
          render={<Link href={giftPaymentRoutePaths.hallOfGlory} />}
        />
      }
    >
      <Trophy aria-hidden="true" className={classNames.historyIcon} />
    </TooltipTrigger>
    <TooltipContent>{texts.hallOfGlory}</TooltipContent>
  </Tooltip>
);
