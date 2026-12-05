'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { PixelIconName } from '@/features/pixel-icons/constants/pixel-icon.constants';
import { getHeaderMenuItemClassName } from '../header.styles';
import { ProjectStyleMenuIcon } from '../ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { headerNavLinkButtonClassNames as classNames } from './header-nav-link-button.styles';

type HeaderNavLinkButtonProps = {
  href: string;
  iconName: PixelIconName;
  isActive: boolean;
  isMenuOpen: boolean;
  isMobile: boolean | null;
  label: string;
  onNavigate: () => void;
};

export const HeaderNavLinkButton = ({
  href,
  iconName,
  isActive,
  isMenuOpen,
  isMobile,
  label,
  onNavigate,
}: HeaderNavLinkButtonProps): ReactNode => {
  const isMobileMenuClosed: boolean = useMemo(
    (): boolean => isMobile !== false && !isMenuOpen,
    [isMenuOpen, isMobile],
  );
  const triggerClassName: string = useMemo(
    (): string => getHeaderMenuItemClassName(isMenuOpen, isActive),
    [isActive, isMenuOpen],
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <CircleButton
            aria-current={isActive ? 'page' : undefined}
            aria-hidden={isMobileMenuClosed}
            aria-label={label}
            className={triggerClassName}
            nativeButton={false}
            onClick={onNavigate}
            render={<Link href={href} />}
            tabIndex={isMobileMenuClosed ? -1 : 0}
          />
        }
      >
        <ProjectStyleMenuIcon className={classNames.icon} name={iconName} />
      </TooltipTrigger>
      <TooltipContent align="center" side="right">
        {label}
      </TooltipContent>
    </Tooltip>
  );
};
