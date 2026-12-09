import { cn } from '@/utils/class-names.utils';

export const settingsMenuButtonClassNames = {
  triggerIcon: cn('size-8'),
  popover: cn('flex flex-col', 'w-[min(24rem,calc(100vw-2rem))] gap-4'),
  separator: cn('border-border'),
} as const;
