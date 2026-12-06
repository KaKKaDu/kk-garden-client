import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';

export const ok = <T extends object>(data: T) => ({ success: true as const, data });
export const fail = (message: string) => ({
  success: false as const,
  errors: [Object.assign(new Error(message), { status: 500 })],
});

export const configuredProfile = (accent: { effectiveHex: string; customHex?: string }) =>
  ({
    configured: true,
    displayName: 'Rose Gardener',
    accent,
    avatar: null,
    lookupCode: null,
  }) as ProfileOwnerResponse;

export const unconfiguredProfile = {
  configured: false,
  accent: { effectiveHex: '#7DBE5E' },
  avatar: null,
  lookupCode: null,
} as ProfileOwnerResponse;
