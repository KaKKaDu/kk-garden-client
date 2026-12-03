'use client';

import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { approvalRoutePaths } from '@/features/approvals/constants/approval-route.constants';
import { authRoutePaths } from '@/features/auth/constants/auth-route.constants';
import { giftPaymentRoutePaths } from '@/features/gift-payment/constants/gift-payment-route.constants';
import { ownershipRoutePaths } from '@/features/ownership/constants/ownership-route.constants';
import { profileRoutePaths } from '@/features/profile/constants/profile-route.constants';
import { useMediaQuery } from '@/hooks/use-media-query';
import { AccentColorPickerButton } from './AccentColorPickerButton/AccentColorPickerButton';
import { GardenSharingButton } from './GardenSharingButton/GardenSharingButton';
import { HeaderLogoButton } from './HeaderLogoButton/HeaderLogoButton';
import { MobileMenuCloseButton } from './MobileMenuCloseButton/MobileMenuCloseButton';
import { PresentButton } from './PresentButton/PresentButton';
import { ProfileDropdown } from './ProfileDropdown/ProfileDropdown';
import { VerificationButton } from './VerificationButton/VerificationButton';
import { getHeaderNavClassName, headerClassNames } from './header.styles';
import { headerTexts as texts } from './texts';

const mobileMediaQuery: string = '(max-width: 767px)';

const isPathActive = (pathname: string, routePath: string): boolean =>
  routePath === '/'
    ? pathname === routePath
    : pathname === routePath || pathname.startsWith(`${routePath}/`);

export const Header = (): ReactNode => {
  const pathname: string = usePathname() ?? '';
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const isHomeActive: boolean = useMemo(
    (): boolean => isPathActive(pathname, authRoutePaths.main),
    [pathname],
  );
  const isApprovalsActive: boolean = useMemo(
    (): boolean => isPathActive(pathname, approvalRoutePaths.page),
    [pathname],
  );
  const isPresentActive: boolean = useMemo(
    (): boolean => isPathActive(pathname, giftPaymentRoutePaths.present),
    [pathname],
  );
  const isProfileActive: boolean = useMemo(
    (): boolean => isPathActive(pathname, profileRoutePaths.edit),
    [pathname],
  );
  const isVerificationActive: boolean = useMemo(
    (): boolean => isPathActive(pathname, ownershipRoutePaths.verification),
    [pathname],
  );
  const navClassName: string = useMemo(
    (): string => getHeaderNavClassName(isMenuOpen),
    [isMenuOpen],
  );
  const handleCloseMenu = useCallback((): void => setIsMenuOpen(false), []);
  const handleOpenMenu = useCallback((): void => setIsMenuOpen(true), []);
  const isMobile: boolean | null = useMediaQuery(mobileMediaQuery, handleCloseMenu);

  return (
    <>
      {isMenuOpen ? (
        <button
          aria-label={texts.closeMenu}
          className={headerClassNames.backdrop}
          onClick={handleCloseMenu}
          type="button"
        />
      ) : null}
      <nav aria-label={texts.navigationLabel} className={navClassName}>
        <div className={headerClassNames.content}>
          <div className={headerClassNames.menu}>
            <MobileMenuCloseButton isMenuOpen={isMenuOpen} onClose={handleCloseMenu} />
            <HeaderLogoButton
              isActive={isHomeActive}
              isMenuOpen={isMenuOpen}
              onMenuOpen={handleOpenMenu}
              onNavigate={handleCloseMenu}
            />
            <GardenSharingButton
              isActive={isApprovalsActive}
              isMenuOpen={isMenuOpen}
              isMobile={isMobile}
              onNavigate={handleCloseMenu}
            />
            <PresentButton
              isActive={isPresentActive}
              isMenuOpen={isMenuOpen}
              isMobile={isMobile}
              onNavigate={handleCloseMenu}
            />
            <VerificationButton
              isActive={isVerificationActive}
              isMenuOpen={isMenuOpen}
              isMobile={isMobile}
              onNavigate={handleCloseMenu}
            />
            <AccentColorPickerButton isMenuOpen={isMenuOpen} isMobile={isMobile} />
            <ProfileDropdown
              isActive={isProfileActive}
              isMenuOpen={isMenuOpen}
              isMobile={isMobile}
            />
          </div>
        </div>
      </nav>
    </>
  );
};
