import { cn } from '@/utils/class-names.utils';

export const presentHeadingClassNames = {
  header: cn('flex items-center justify-between', 'gap-4'),
  title: cn('flex items-center', 'gap-4 text-2xl font-semibold', 'sm:gap-5 sm:text-3xl'),
  icon: cn('size-12'),
  historyIcon: cn('size-5'),
} as const;
