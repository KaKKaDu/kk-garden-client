import type { AboutFeatureKey } from '@/features/about/types/about-feature.types';
import { cn } from '@/utils/class-names.utils';

const featureToneClassNames: Record<AboutFeatureKey, string> = {
  generation: 'border-chart-1/60 bg-chart-1/15',
  ownership: 'border-chart-2/60 bg-chart-2/15',
  sharing: 'border-chart-3/60 bg-chart-3/15',
  gifts: 'border-chart-4/60 bg-chart-4/15',
};

export const getAboutFeatureClassName = (featureKey: AboutFeatureKey): string =>
  cn(
    'flex flex-col',
    'gap-2 p-5',
    'border-2',
    featureToneClassNames[featureKey],
    'rounded-2xl transition-transform duration-200 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100',
  );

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
  featureTitle: cn('text-base font-semibold tracking-tight'),
  featureDescription: cn('text-foreground/80', 'text-sm leading-6'),
  notes: cn('flex flex-col', 'gap-3'),
  note: cn('text-muted-foreground', 'text-sm leading-6'),
  signIn: cn('self-start'),
  footer: cn('pt-6', 'border-t'),
} as const;
