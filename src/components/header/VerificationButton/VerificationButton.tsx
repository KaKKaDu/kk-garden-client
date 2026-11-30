'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ownershipRoutePaths } from '@/features/ownership/constants/ownership-route.constants';
import { ProjectStyleMenuIcon } from '../ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import {
  getVerificationButtonClassName,
  verificationButtonClassNames as classNames,
} from './verification-button.styles';
import { verificationButtonTexts as texts } from './texts';

type VerificationButtonProps = {
  isActive: boolean;
  isMenuOpen: boolean;
  isMobile: boolean | null;
  onNavigate: () => void;
};

export const VerificationButton = ({
  isActive,
  isMenuOpen,
  isMobile,
  onNavigate,
}: VerificationButtonProps): ReactNode => {
  const isMobileMenuClosed: boolean = useMemo(
    (): boolean => isMobile !== false && !isMenuOpen,
    [isMenuOpen, isMobile],
  );
  const triggerClassName: string = useMemo(
    (): string => getVerificationButtonClassName(isMenuOpen, isActive),
    [isActive, isMenuOpen],
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <CircleButton
            aria-current={isActive ? 'page' : undefined}
            aria-hidden={isMobileMenuClosed}
            aria-label={texts.openVerification}
            className={triggerClassName}
            nativeButton={false}
            onClick={onNavigate}
            render={<Link href={ownershipRoutePaths.verification} />}
            tabIndex={isMobileMenuClosed ? -1 : 0}
          />
        }
      >
        <ProjectStyleMenuIcon className={classNames.icon} name="certificate" />
      </TooltipTrigger>
      <TooltipContent align="center" side="right">
        {texts.openVerification}
      </TooltipContent>
    </Tooltip>
  );
};
