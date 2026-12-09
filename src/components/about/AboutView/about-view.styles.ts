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
  intro: cn(
    'flex flex-col',
    'gap-2 p-5',
    'border-2 border-primary/30 bg-primary/5',
    'rounded-2xl shadow-[var(--component-shadow-moderate)]',
  ),
  introTitle: cn('text-primary', 'text-xl font-semibold tracking-tight'),
  summary: cn('text-muted-foreground', 'text-base leading-7'),
  features: cn('grid', 'gap-4 sm:grid-cols-2'),
  feature: cn(
    'flex flex-col',
    'gap-3 p-5',
    'border-2 border-primary/60 bg-primary/15',
    'rounded-2xl shadow-[var(--component-shadow-moderate)] transition-[transform,box-shadow] duration-200 hover:scale-[1.03] hover:shadow-[var(--component-shadow-hover)] motion-reduce:transition-none motion-reduce:hover:scale-100',
  ),
  featureTitle: cn('text-primary', 'text-2xl font-semibold tracking-tight'),
  featureDescription: cn('text-foreground/85', 'text-sm leading-6'),
  notes: cn('flex flex-col', 'gap-3'),
  note: cn('text-muted-foreground', 'text-sm leading-6'),
  signIn: cn('self-start'),
  footer: cn('pt-6', 'border-t'),
} as const;
