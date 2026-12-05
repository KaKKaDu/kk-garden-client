import { cn } from '@/utils/class-names.utils';

export const textInputClassNames = {
  input: cn(
    'h-11 w-full min-w-0',
    'px-3 py-2',
    'placeholder:text-muted-foreground',
    'text-base placeholder:font-sans placeholder:tracking-normal',
  ),
} as const;
