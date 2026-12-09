import { cn } from '@/utils/class-names.utils';

export const brandHomeLinkClassNames = {
  link: cn(
    'flex items-center self-start',
    'mb-4 gap-3',
    'rounded-md text-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
  ),
} as const;
