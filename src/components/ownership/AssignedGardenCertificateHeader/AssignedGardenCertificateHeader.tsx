'use client';

import type { GardenProfileResponse } from '@kk-garden/shared/schemas';
import { UserRound } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { useProfileStore } from '@/features/profile/store/profile.store';
import { useProfileReveal } from '@/hooks/use-profile-reveal/use-profile-reveal';
import {
  certificateAvatarFramePosition,
  assignedGardenCertificateHeaderClassNames as classNames,
  getProfileBioClassName,
  getProfileNameClassName,
  getProfileRevealFrameClassName,
} from './assigned-garden-certificate-header.styles';
import { assignedGardenCertificateHeaderTexts as texts } from './texts';

type AssignedGardenCertificateHeaderProps = {
  profileOverride?: GardenProfileResponse;
};

export const AssignedGardenCertificateHeader = ({
  profileOverride,
}: AssignedGardenCertificateHeaderProps): ReactNode => {
  const signedInProfile = useProfileStore((state) => state.profile);
  const {
    isRevealed: isProfileExpanded,
    handleBlur,
    handleFocus,
    handlePointerEnter,
    handlePointerLeave,
    handleToggle,
  } = useProfileReveal();
  const profileName: string = useMemo(
    (): string =>
      profileOverride?.displayName ??
      (signedInProfile?.configured === true
        ? signedInProfile.displayName
        : texts.defaultProfileName),
    [profileOverride?.displayName, signedInProfile],
  );
  const avatarUrl: string | null = useMemo(
    (): string | null =>
      profileOverride !== undefined
        ? (profileOverride.avatar?.url ?? null)
        : (signedInProfile?.avatar?.url ?? null),
    [profileOverride, signedInProfile?.avatar?.url],
  );
  const profileBio: string | null = useMemo(
    (): string | null =>
      profileOverride !== undefined
        ? (profileOverride.bio ?? null)
        : signedInProfile?.configured === true
          ? (signedInProfile.bio ?? null)
          : null,
    [profileOverride, signedInProfile],
  );
  const profileCode: string | null = useMemo(
    (): string | null =>
      profileOverride !== undefined
        ? (profileOverride.lookupCode ?? null)
        : (signedInProfile?.lookupCode ?? null),
    [profileOverride, signedInProfile?.lookupCode],
  );
  const profileRevealFrameClassName: string = useMemo(
    (): string => getProfileRevealFrameClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const profileNameClassName: string = useMemo(
    (): string => getProfileNameClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const profileBioClassName: string = useMemo(
    (): string => getProfileBioClassName(isProfileExpanded),
    [isProfileExpanded],
  );

  return (
    <header className={classNames.root}>
      <button
        aria-controls={profileBio !== null ? 'assigned-garden-profile-bio' : undefined}
        aria-expanded={isProfileExpanded}
        className={classNames.profileRevealButton}
        onBlur={handleBlur}
        onClick={handleToggle}
        onFocus={handleFocus}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        type="button"
      >
        <span className={profileRevealFrameClassName}>
          <span className={classNames.avatar} style={certificateAvatarFramePosition}>
            {avatarUrl !== null ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className={classNames.avatarImage} src={avatarUrl} />
            ) : (
              <UserRound aria-hidden="true" className={classNames.avatarFallback} />
            )}
          </span>
          <ProjectStyleMenuIcon className={classNames.certificateFrame} name="certificateFrame" />
        </span>
        <span className={classNames.profileContent}>
          <span className={classNames.ownershipStatement}>{texts.belongsTo}</span>
          <span className={profileNameClassName}>{profileName}</span>
          {profileCode !== null ? (
            <span className={classNames.lookupCode}>
              {texts.profileCode}: <span>{profileCode}</span>
            </span>
          ) : null}
        </span>
      </button>
      {profileBio !== null ? (
        <blockquote
          aria-hidden={!isProfileExpanded}
          className={profileBioClassName}
          id="assigned-garden-profile-bio"
        >
          {profileBio}
        </blockquote>
      ) : null}
    </header>
  );
};
