'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { presentViewTexts as texts } from '../texts';
import { hallOfGloryButtonClassNames as classNames } from './hall-of-glory-button.styles';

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
      <ProjectStyleMenuIcon className={classNames.icon} name="trophy" />
    </TooltipTrigger>
    <TooltipContent>{texts.hallOfGlory}</TooltipContent>
  </Tooltip>
);
