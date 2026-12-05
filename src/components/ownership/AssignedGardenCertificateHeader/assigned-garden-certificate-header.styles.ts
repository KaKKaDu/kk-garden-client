import type { CSSProperties } from 'react';
import { cn } from '@/utils/class-names.utils';

export const certificateAvatarFramePosition: CSSProperties = {
  left: '50%',
  top: '41%',
  width: '49%',
  height: '49%',
};

export const assignedGardenCertificateHeaderClassNames = {
  root: cn(
    'relative mb-6 overflow-hidden p-6 sm:p-8',
    'border-2 border-primary/30',
    'rounded-2xl bg-gradient-to-br from-primary/15 via-accent/20 to-secondary/30',
    'text-left shadow-[var(--component-shadow-large)]',
  ),
  profileRevealButton: cn(
    'flex w-full flex-col items-start gap-4 text-left sm:flex-row sm:items-center sm:gap-6',
    'cursor-pointer rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-ring/50',
  ),
  avatarFrame: cn(
    'relative grid shrink-0 place-items-center',
    'transition-[width,height] duration-300 ease-out motion-reduce:transition-none',
  ),
  certificateFrame: cn('absolute inset-0 z-10 size-full'),
  avatar: cn(
    'absolute grid -translate-x-1/2 -translate-y-1/2',
    'place-items-center overflow-hidden rounded-full bg-muted',
  ),
  avatarImage: cn('block size-full object-cover'),
  avatarFallback: cn('size-10 text-primary'),
  profileContent: cn('block min-w-0 flex-1'),
  ownershipStatement: cn('text-muted-foreground', 'text-sm sm:text-base'),
  profileName: cn(
    'mt-1 block break-words font-bold tracking-wide text-primary',
    'transition-[font-size] duration-300 ease-out motion-reduce:transition-none',
  ),
  profileBio: cn(
    'max-w-xl overflow-hidden rounded-xl border-l-4 border-primary/60 bg-card/60 px-5 py-4 text-left text-muted-foreground',
    'text-sm italic leading-relaxed sm:text-base',
    'transition-[max-height,opacity,transform,margin,padding,border-width] duration-300 ease-out motion-reduce:transition-none',
  ),
  lookupCode: cn(
    'mt-2 block w-fit rounded-full border border-primary/20 bg-card/75 px-4 py-1.5',
    'text-muted-foreground text-xs',
  ),
} as const;

export const getProfileRevealFrameClassName = (isExpanded: boolean): string =>
  cn(
    assignedGardenCertificateHeaderClassNames.avatarFrame,
    isExpanded ? 'size-48 sm:size-52' : 'size-40',
  );

export const getProfileNameClassName = (isExpanded: boolean): string =>
  cn(
    assignedGardenCertificateHeaderClassNames.profileName,
    isExpanded ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl',
  );

export const getProfileBioClassName = (isExpanded: boolean): string =>
  cn(
    assignedGardenCertificateHeaderClassNames.profileBio,
    isExpanded
      ? 'mt-4 max-h-48 translate-y-0 opacity-100'
      : 'mt-0 max-h-0 border-l-0 p-0 -translate-y-2 opacity-0',
  );
