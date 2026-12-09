import type { ClientPasskey } from '@/services/auth/auth.types';

const passkeyDateFormat: Intl.DateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export const formatPasskeyCreatedAt = (createdAt: Date | string): string => {
  const date: Date = new Date(createdAt);

  return Number.isNaN(date.getTime()) ? '' : passkeyDateFormat.format(date);
};

export const getPasskeyDisplayName = (
  passkey: Pick<ClientPasskey, 'name' | 'createdAt'>,
  getFallbackName: (createdAt: string) => string,
): string => {
  const name: string = passkey.name?.trim() ?? '';

  return name.length > 0 ? name : getFallbackName(formatPasskeyCreatedAt(passkey.createdAt));
};
