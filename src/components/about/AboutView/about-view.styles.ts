import { cn } from '@/utils/class-names.utils';

export const aboutViewClassNames = {
  main: cn('flex items-center justify-center', 'min-h-screen p-4 sm:p-8', 'bg-muted/40'),
  card: cn(
    'flex flex-col',
    'w-full max-w-3xl gap-8 p-6 sm:p-10',
    'border-2 bg-card',
    'rounded-3xl shadow-[var(--component-shadow-large)]',
  ),
  header: cn('flex flex-col', 'gap-5'),
  brandRow: cn('flex items-center', 'gap-4'),
  brandName: cn('text-4xl font-semibold tracking-tight'),
  summary: cn('text-lg leading-8'),
  features: cn('grid', 'gap-4 sm:grid-cols-2'),
  feature: cn('flex flex-col', 'gap-2 p-5', 'border-2 bg-muted/30', 'rounded-2xl'),
  featureTitle: cn('text-base font-semibold tracking-tight'),
  featureDescription: cn('text-muted-foreground', 'text-sm leading-6'),
  notes: cn('flex flex-col', 'gap-3'),
  note: cn('text-muted-foreground', 'text-sm leading-6'),
  signIn: cn('self-start', 'h-11 px-5'),
  footer: cn('pt-6', 'border-t'),
} as const;
