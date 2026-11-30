import { cn } from '@/utils/class-names.utils';

export const verificationScoreClassNames = {
  panel: cn(
    'space-y-5 rounded-2xl border-2 p-4 sm:p-5',
    'shadow-[var(--component-shadow-moderate)]',
  ),
  panelSuccess: cn('border-border bg-background/40'),
  panelWarning: cn('border-destructive/40 bg-destructive/5'),
  heading: cn('flex items-center justify-between gap-4'),
  label: cn('text-lg font-semibold sm:text-xl'),
  scoreSuccess: cn('shrink-0', 'text-primary', 'text-4xl font-bold tabular-nums'),
  scoreWarning: cn('shrink-0', 'text-destructive', 'text-4xl font-bold tabular-nums'),
  progressTrack: cn('h-3 overflow-hidden rounded-full bg-muted'),
  progressSuccess: cn(
    'block h-full rounded-full bg-sharing-approved',
    'transition-[width] duration-500 motion-reduce:transition-none',
  ),
  progressWarning: cn(
    'block h-full rounded-full bg-destructive',
    'transition-[width] duration-500 motion-reduce:transition-none',
  ),
  warningPanel: cn(
    'flex items-start gap-3 p-4',
    'border-2 border-destructive/30 bg-destructive/5 text-destructive',
    'rounded-xl',
  ),
  successPanel: cn(
    'flex items-start gap-3 p-4',
    'border-2 border-sharing-approved/30 bg-sharing-approved/10 text-sharing-approved',
    'rounded-xl',
  ),
  noticeIcon: cn('mt-0.5 size-5 shrink-0'),
  noticeTitle: cn('font-semibold'),
  noticeDescription: cn('mt-1', 'text-sm leading-relaxed'),
} as const;

export const getVerificationScorePanelClassName = (isWarning: boolean): string =>
  cn(
    verificationScoreClassNames.panel,
    isWarning ? verificationScoreClassNames.panelWarning : verificationScoreClassNames.panelSuccess,
  );
