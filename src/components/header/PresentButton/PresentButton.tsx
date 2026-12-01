'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { ProjectStyleMenuIcon } from '../ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import {
  getPresentButtonClassName,
  presentButtonClassNames as classNames,
} from './present-button.styles';
import { presentButtonTexts as texts } from './texts';

type PresentButtonProps = {
  isActive: boolean;
  isMenuOpen: boolean;
  isMobile: boolean | null;
  onNavigate: () => void;
};

export const PresentButton = ({
  isActive,
  isMenuOpen,
  isMobile,
  onNavigate,
}: PresentButtonProps): ReactNode => {
  const isMobileMenuClosed: boolean = useMemo(
    (): boolean => isMobile !== false && !isMenuOpen,
    [isMenuOpen, isMobile],
  );
  const triggerClassName: string = useMemo(
    (): string => getPresentButtonClassName(isMenuOpen, isActive),
    [isActive, isMenuOpen],
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <CircleButton
            aria-current={isActive ? 'page' : undefined}
            aria-hidden={isMobileMenuClosed}
            aria-label={texts.openPresent}
            className={triggerClassName}
            nativeButton={false}
            onClick={onNavigate}
            render={<Link href={giftPaymentRoutePaths.present} />}
            tabIndex={isMobileMenuClosed ? -1 : 0}
          />
        }
      >
        <ProjectStyleMenuIcon className={classNames.icon} name="gift" />
      </TooltipTrigger>
      <TooltipContent align="center" side="right">
        {texts.openPresent}
      </TooltipContent>
    </Tooltip>
  );
};
