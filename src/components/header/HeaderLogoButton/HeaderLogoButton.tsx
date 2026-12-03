'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { CircleButton } from '@/components/ui/circle-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ProjectStyleMenuIcon } from '../ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import {
  getHomeLinkClassName,
  getMenuButtonClassName,
  headerLogoButtonClassNames as classNames,
} from './header-logo-button.styles';
import { headerLogoButtonTexts as texts } from './texts';

type HeaderLogoButtonProps = {
  isActive: boolean;
  isMenuOpen: boolean;
  onMenuOpen: () => void;
  onNavigate: () => void;
};

const LogoImage = (): ReactNode => <ProjectStyleMenuIcon className={classNames.logo} name="logo" />;

export const HeaderLogoButton = ({
  isActive,
  isMenuOpen,
  onMenuOpen,
  onNavigate,
}: HeaderLogoButtonProps): ReactNode => {
  const menuButtonClassName: string = useMemo(
    (): string => getMenuButtonClassName(isMenuOpen),
    [isMenuOpen],
  );
  const homeLinkClassName: string = useMemo(
    (): string => getHomeLinkClassName(isMenuOpen, isActive),
    [isActive, isMenuOpen],
  );

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <CircleButton
              aria-expanded={isMenuOpen}
              aria-label={texts.openMenu}
              className={menuButtonClassName}
              onClick={onMenuOpen}
              type="button"
            />
          }
        >
          <LogoImage />
        </TooltipTrigger>
        <TooltipContent align="center" side="right">
          {texts.openMenu}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          render={
            <CircleButton
              aria-current={isActive ? 'page' : undefined}
              aria-label={texts.home}
              className={homeLinkClassName}
              nativeButton={false}
              onClick={onNavigate}
              render={<Link href={authRoutePaths.main} />}
            />
          }
        >
          <LogoImage />
        </TooltipTrigger>
        <TooltipContent align="center" side="right">
          {texts.home}
        </TooltipContent>
      </Tooltip>
    </>
  );
};
