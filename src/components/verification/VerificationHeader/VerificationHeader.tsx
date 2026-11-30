import type { FocusEvent, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
import { UserRound } from 'lucide-react';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { useProfileStore } from '@/features/profile/store/profile.store';
import {
  getVerificationCertificateClassName,
  getVerificationProfileBioClassName,
  getVerificationProfileNameClassName,
  verificationHeaderClassNames as classNames,
} from './verification-header.styles';
import { verificationHeaderTexts as texts } from './texts';

type VerificationHeaderProps = {
  isWarning: boolean;
};

export const VerificationHeader = ({ isWarning }: VerificationHeaderProps): ReactNode => {
  const profile = useProfileStore((state) => state.profile);
  const [isPointerOverProfile, setIsPointerOverProfile] = useState<boolean>(false);
  const [isProfileFocused, setIsProfileFocused] = useState<boolean>(false);
  const [isProfilePinned, setIsProfilePinned] = useState<boolean>(false);
  const profileBio: string | null = useMemo(
    (): string | null => (profile?.configured === true ? (profile.bio ?? null) : null),
    [profile],
  );
  const isProfileExpanded: boolean = useMemo(
    (): boolean =>
      profileBio !== null && (isPointerOverProfile || isProfileFocused || isProfilePinned),
    [isPointerOverProfile, isProfileFocused, isProfilePinned, profileBio],
  );
  const profileNameClassName: string = useMemo(
    (): string => getVerificationProfileNameClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const profileBioClassName: string = useMemo(
    (): string => getVerificationProfileBioClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const handleProfilePointerEnter = useCallback((): void => {
    setIsPointerOverProfile(true);
  }, []);
  const handleProfilePointerLeave = useCallback((): void => {
    setIsPointerOverProfile(false);
  }, []);
  const handleProfileFocus = useCallback((): void => {
    setIsProfileFocused(true);
  }, []);
  const handleProfileBlur = useCallback((event: FocusEvent<HTMLDivElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsProfileFocused(false);
    }
  }, []);
  const handleProfileToggle = useCallback((): void => {
    setIsProfilePinned((isPinned: boolean): boolean => !isPinned);
  }, []);
  const avatarContent: ReactNode =
    profile?.configured === true && profile.avatar?.url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" className={classNames.avatarImage} src={profile.avatar.url} />
    ) : (
      <UserRound aria-hidden="true" className={classNames.avatarFallback} />
    );

  return (
    <header className={classNames.header}>
      <div className={getVerificationCertificateClassName(isWarning)}>
        <h1 className="sr-only" id="verification-title">
          {texts.certificateLabel}
        </h1>
        <div
          className={classNames.profileContent}
          onBlur={handleProfileBlur}
          onFocus={handleProfileFocus}
          onPointerEnter={handleProfilePointerEnter}
          onPointerLeave={handleProfilePointerLeave}
        >
          {profileBio !== null ? (
            <button
              aria-controls="verification-profile-bio"
              aria-expanded={isProfileExpanded}
              aria-label={`${isProfileExpanded ? texts.hideBioFor : texts.showBioFor} ${profile?.configured === true ? profile.displayName : ''}`}
              className={classNames.avatarButton}
              onClick={handleProfileToggle}
              type="button"
            >
              <span className={classNames.avatar}>{avatarContent}</span>
            </button>
          ) : (
            <span className={classNames.avatar}>{avatarContent}</span>
          )}
          {profile?.configured === true ? (
            <div className={classNames.profileDetails}>
              <p className={classNames.ownershipStatement}>{texts.integrityProvenFor}</p>
              <p className={profileNameClassName}>{profile.displayName}</p>
              {profile.lookupCode ? (
                <p className={classNames.lookupCode}>
                  <span>{texts.profileCodeLabel}</span>
                  <span>{profile.lookupCode}</span>
                </p>
              ) : null}
              {profileBio !== null ? (
                <blockquote
                  aria-hidden={!isProfileExpanded}
                  className={profileBioClassName}
                  id="verification-profile-bio"
                >
                  {profileBio}
                </blockquote>
              ) : null}
            </div>
          ) : null}
        </div>
        {!isWarning ? (
          <div className={classNames.certificateAction}>
            <ProjectStyleMenuIcon className={classNames.icon} name="certificateLarge" />
          </div>
        ) : null}
      </div>
    </header>
  );
};
