import { UserRound } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { useProfileStore } from '@/features/profile/store/profile.store';
import { useProfileReveal } from '@/hooks/use-profile-reveal/use-profile-reveal';
import {
  getVerificationCertificateClassName,
  getVerificationProfileBioClassName,
  getVerificationProfileNameClassName,
  getVerificationSealClassName,
  verificationHeaderClassNames as classNames,
} from './verification-header.styles';
import type { VerificationHeaderState } from './verification-header.types';
import { verificationHeaderTexts as texts } from './texts';

type VerificationHeaderProps = {
  state: VerificationHeaderState;
};

const statementTexts: Record<VerificationHeaderState, string> = {
  checking: texts.integrityCheckingFor,
  unverified: texts.integrityNotCheckedFor,
  warning: texts.integrityNotFullyProvenFor,
  proven: texts.integrityProvenFor,
};

export const VerificationHeader = ({ state }: VerificationHeaderProps): ReactNode => {
  const profile = useProfileStore((state) => state.profile);
  const {
    isRevealed,
    handleBlur,
    handleFocus,
    handlePointerEnter,
    handlePointerLeave,
    handleToggle,
  } = useProfileReveal();
  const profileBio: string | null = useMemo(
    (): string | null => (profile?.configured === true ? (profile.bio ?? null) : null),
    [profile],
  );
  const isProfileExpanded: boolean = useMemo(
    (): boolean => profileBio !== null && isRevealed,
    [isRevealed, profileBio],
  );
  const profileNameClassName: string = useMemo(
    (): string => getVerificationProfileNameClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const profileBioClassName: string = useMemo(
    (): string => getVerificationProfileBioClassName(isProfileExpanded),
    [isProfileExpanded],
  );
  const avatarContent: ReactNode =
    profile?.configured === true && profile.avatar?.url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" className={classNames.avatarImage} src={profile.avatar.url} />
    ) : (
      <UserRound aria-hidden="true" className={classNames.avatarFallback} />
    );

  return (
    <header className={classNames.header}>
      <div aria-busy={state === 'checking'} className={getVerificationCertificateClassName(state)}>
        <h1 className={classNames.srOnly} id="verification-title">
          {texts.certificateLabel}
        </h1>
        <div
          className={classNames.profileContent}
          onBlur={handleBlur}
          onFocus={handleFocus}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          {profileBio !== null ? (
            <button
              aria-controls="verification-profile-bio"
              aria-expanded={isProfileExpanded}
              aria-label={`${isProfileExpanded ? texts.hideBioFor : texts.showBioFor} ${profile?.configured === true ? profile.displayName : ''}`}
              className={classNames.avatarButton}
              onClick={handleToggle}
              type="button"
            >
              <span className={classNames.avatar}>{avatarContent}</span>
            </button>
          ) : (
            <span className={classNames.avatar}>{avatarContent}</span>
          )}
          {profile?.configured === true ? (
            <div className={classNames.profileDetails}>
              <p className={classNames.ownershipStatement}>{statementTexts[state]}</p>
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
        {state === 'checking' || state === 'proven' ? (
          <div className={classNames.certificateAction}>
            <ProjectStyleMenuIcon
              key={state}
              className={getVerificationSealClassName(state)}
              name="certificateLarge"
            />
          </div>
        ) : null}
      </div>
    </header>
  );
};
