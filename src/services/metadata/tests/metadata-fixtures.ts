import { jest } from '@jest/globals';
import type { SuccessDataAny } from '@kk-garden/shared/errors';

export const profileName = 'Rose Gardener';

export const configuredProfile = {
  configured: true,
  displayName: profileName,
  accent: { effectiveHex: '#336633' },
  avatar: null,
  lookupCode: null,
};

export const unconfiguredProfile = {
  configured: false,
  accent: { effectiveHex: '#336633' },
  avatar: null,
  lookupCode: null,
};

export const jsonResponse = (body: unknown, status: number = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

export const createLogger = () => ({
  report: jest.fn<(context: string, data: SuccessDataAny) => void>(),
});
