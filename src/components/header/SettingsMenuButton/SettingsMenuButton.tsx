'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { PasskeySettings } from '@/components/settings/PasskeySettings/PasskeySettings';
import { SettingsLinks } from '@/components/settings/SettingsLinks/SettingsLinks';
import { CircleButton } from '@/components/ui/circle-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getHeaderMenuItemClassName } from '../header.styles';
import { ProjectStyleMenuIcon } from '../ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { settingsMenuButtonClassNames as classNames } from './settings-menu-button.styles';
import { settingsMenuButtonTexts as texts } from './texts';

type SettingsMenuButtonProps = {
  isMenuOpen: boolean;
  isMobile: boolean | null;
};

export const SettingsMenuButton = ({
  isMenuOpen,
  isMobile,
}: SettingsMenuButtonProps): ReactNode => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const triggerClassName: string = useMemo(
    (): string => getHeaderMenuItemClassName(isMenuOpen, false),
    [isMenuOpen],
  );
  const isMobileMenuClosed: boolean = useMemo(
    (): boolean => isMobile !== false && !isMenuOpen,
    [isMenuOpen, isMobile],
  );

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-hidden={isMobileMenuClosed}
              aria-label={texts.openSettings}
              className={triggerClassName}
              render={<CircleButton />}
              tabIndex={isMobileMenuClosed ? -1 : 0}
            />
          }
        >
          <ProjectStyleMenuIcon className={classNames.triggerIcon} name="settings" />
        </TooltipTrigger>
        <TooltipContent align="center" side="right">
          {texts.openSettings}
        </TooltipContent>
      </Tooltip>
      <PopoverContent aria-label={texts.openSettings} className={classNames.popover}>
        <PasskeySettings />
        <hr className={classNames.separator} />
        <SettingsLinks />
      </PopoverContent>
    </Popover>
  );
};
