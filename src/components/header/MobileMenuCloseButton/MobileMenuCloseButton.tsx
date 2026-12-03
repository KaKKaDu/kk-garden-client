'use client';

import { X } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  getMobileMenuCloseContentClassName,
  getMobileMenuCloseWrapperClassName,
} from './mobile-menu-close-button.styles';
import { mobileMenuCloseButtonTexts as texts } from './texts';

type MobileMenuCloseButtonProps = {
  isMenuOpen: boolean;
  onClose: () => void;
};

export const MobileMenuCloseButton = ({
  isMenuOpen,
  onClose,
}: MobileMenuCloseButtonProps): ReactNode => {
  const wrapperClassName: string = useMemo(
    (): string => getMobileMenuCloseWrapperClassName(isMenuOpen),
    [isMenuOpen],
  );
  const contentClassName: string = useMemo(
    (): string => getMobileMenuCloseContentClassName(isMenuOpen),
    [isMenuOpen],
  );

  return (
    <div className={wrapperClassName} inert={!isMenuOpen}>
      <div className={contentClassName}>
        <Button
          aria-label={texts.closeMenu}
          onClick={onClose}
          size="icon"
          type="button"
          variant="ghost"
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};
