import { cn } from '@/utils/class-names.utils';
import type { VerificationHeaderState } from './verification-header.types';

export const verificationHeaderClassNames = {
  header: cn('w-full'),
  profileCard: cn(
    'relative mx-auto grid w-full max-w-4xl grid-cols-1 items-center gap-4 p-4 text-left sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6 sm:p-6',
    'rounded-2xl border-2',
    'shadow-[var(--component-shadow-moderate)]',
  ),
  certificateNormal: cn('border-accent/60 bg-accent/50'),
  certificatePending: cn('border-dashed border-primary/30 bg-card/60'),
  certificateWarning: cn(
    'border-destructive/50 bg-gradient-to-br from-destructive/10 via-card to-destructive/5',
  ),
  profileContent: cn(
    'flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5',
  ),
  avatarButton: cn(
    'rounded-full outline-none transition-transform hover:scale-105',
    'focus-visible:ring-4 focus-visible:ring-ring/50 motion-reduce:transition-none',
  ),
  avatar: cn(
    'grid size-20 shrink-0 place-items-center overflow-hidden rounded-full',
    'border-2 border-primary/30 bg-background sm:size-24',
  ),
  avatarImage: cn('size-full object-cover'),
  avatarFallback: cn('size-8 text-muted-foreground'),
  profileDetails: cn('min-w-0 flex-1'),
  ownershipStatement: cn('text-muted-foreground', 'text-sm sm:text-base'),
  profileName: cn(
    'break-words font-semibold text-primary transition-[font-size] duration-300 ease-out',
    'motion-reduce:transition-none',
  ),
  lookupCode: cn(
    'mt-2 inline-flex max-w-full flex-wrap gap-x-2 break-all rounded-full',
    'border border-primary/20 bg-card/75 px-4 py-1.5 text-xs text-muted-foreground',
  ),
  profileBio: cn(
    'overflow-hidden rounded-xl border-l-4 border-primary/60 bg-card/60 px-4 text-left italic text-muted-foreground',
    'text-sm leading-relaxed sm:text-base',
    'transition-[max-height,opacity,transform,margin,padding,border-width] duration-300 ease-out',
    'motion-reduce:transition-none',
  ),
  certificateAction: cn('flex min-w-20 justify-center sm:justify-self-end'),
  icon: cn('size-20 sm:size-24'),
  sealPending: cn('animate-pulse opacity-30 grayscale motion-reduce:animate-none'),
  sealProven: cn('animate-in fade-in zoom-in-75 duration-500 motion-reduce:animate-none'),
  srOnly: cn('sr-only'),
} as const;

export const getVerificationCertificateClassName = (state: VerificationHeaderState): string =>
  cn(
    verificationHeaderClassNames.profileCard,
    state === 'proven'
      ? verificationHeaderClassNames.certificateNormal
      : state === 'warning'
        ? verificationHeaderClassNames.certificateWarning
        : verificationHeaderClassNames.certificatePending,
  );

export const getVerificationSealClassName = (state: VerificationHeaderState): string =>
  cn(
    verificationHeaderClassNames.icon,
    state === 'proven'
      ? verificationHeaderClassNames.sealProven
      : verificationHeaderClassNames.sealPending,
  );

export const getVerificationProfileNameClassName = (isExpanded: boolean): string =>
  cn(
    verificationHeaderClassNames.profileName,
    isExpanded ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl',
  );

export const getVerificationProfileBioClassName = (isExpanded: boolean): string =>
  cn(
    verificationHeaderClassNames.profileBio,
    isExpanded
      ? 'mt-3 max-h-48 translate-y-0 py-3 opacity-100'
      : 'mt-0 max-h-0 -translate-y-2 border-l-0 p-0 opacity-0',
  );
