import { AppError } from '@kk-garden/shared/errors';
import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';

export const lookupCode = 'ABCDEFGHJKMNPQRS';

export const configuredProfile = {
  configured: true,
  displayName: 'Rose Gardener',
  bio: 'Grows tulips.',
  accent: { effectiveHex: '#336633' },
  avatar: { url: 'https://cdn.garden.test/avatar.png', expiresAt: '2026-12-08T10:00:00.000Z' },
  lookupCode,
} satisfies ProfileOwnerResponse;

export const newProfile = {
  configured: false,
  accent: { effectiveHex: '#336633' },
  avatar: null,
  lookupCode,
} satisfies ProfileOwnerResponse;

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
