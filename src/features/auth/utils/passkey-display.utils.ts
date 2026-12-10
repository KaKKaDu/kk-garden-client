import type { ClientPasskey } from '@/services/auth/auth.types';

const padDatePart = (value: number): string => String(value).padStart(2, '0');

export const formatPasskeyCreatedAt = (createdAt: Date | string): string => {
  const date: Date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return [padDatePart(date.getDate()), padDatePart(date.getMonth() + 1), date.getFullYear()].join(
    '.',
  );
};

export const getPasskeyDisplayName = (
  passkey: Pick<ClientPasskey, 'name' | 'createdAt'>,
  getFallbackName: (createdAt: string) => string,
): string => {
  const name: string = passkey.name?.trim() ?? '';

  return name.length > 0 ? name : getFallbackName(formatPasskeyCreatedAt(passkey.createdAt));
};
