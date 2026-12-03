import { cn } from '@/utils/class-names.utils';

export const projectStyleMenuIconClassNames = {
  root: cn(
    'block shrink-0 overflow-hidden pointer-events-none',
    'size-8',
    '[&>svg]:block [&>svg]:size-full',
  ),
} as const;

export const getProjectStyleMenuIconClassName = (className?: string): string =>
  cn(projectStyleMenuIconClassNames.root, className);
