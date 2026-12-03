import { cn } from '@/utils/class-names.utils';

export const giftRecipientFormClassNames = {
  inputRow: cn('flex items-center', 'gap-3'),
  submitButton: cn('size-14 border-primary bg-primary text-primary-foreground'),
  submitIcon: cn('size-6'),
  loadingIcon: cn('size-5'),
} as const;
