'use client';

import { passkeyClient } from '@better-auth/passkey/client';
import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { AppError, handleError } from '@kk-garden/shared/errors';
import type { z } from 'zod';
import type { ApiUrlResult } from '@/services/api/api.types';
import type { ApiService } from '@/services/api/api.service';
import type { AuthOperationResult, BetterAuthClient, BetterAuthClientOptions } from './auth.types';

type AuthApiError = { message?: string; status?: number; code?: string };

type AuthApiResponse<Data extends object> = {
  data: Data | null;
  error: AuthApiError | null;
};

type UnvalidatedAuthApiResponse = {
  data: unknown;
  error: AuthApiError | null;
};

type AuthOperation<Data extends object> = (
  client: BetterAuthClient,
) => Promise<AuthApiResponse<Data>>;

let betterAuthClient: BetterAuthClient | null = null;

export const getBetterAuthClient = (apiService: ApiService): BetterAuthClient => {
  if (betterAuthClient !== null) {
    return betterAuthClient;
  }

  const baseUrlResult: ApiUrlResult = apiService.getUrl('/');

  if (!baseUrlResult.success) {
    throw new Error(baseUrlResult.errors[0]?.message ?? 'API base URL resolution failed.');
  }

  if (baseUrlResult.data === undefined) {
    throw new Error('API base URL resolution returned no data.');
  }

  betterAuthClient = createAuthClient<BetterAuthClientOptions>({
    baseURL: baseUrlResult.data,
    basePath: '/api/auth',
    fetchOptions: { credentials: 'include' },
    plugins: [emailOTPClient(), passkeyClient()],
  });

  return betterAuthClient;
};

export const executeAuthOperation = async <Data extends object>(
  apiService: ApiService,
  operation: AuthOperation<Data>,
): AuthOperationResult<Data> => {
  try {
    if (typeof window === 'undefined') {
      throw new Error('Better Auth operations must run in a browser.');
    }

    const client: BetterAuthClient = getBetterAuthClient(apiService);
    const response: AuthApiResponse<Data> = await operation(client);

    if (response.error !== null) {
      throw new AppError({
        status: response.error.status,
        message: response.error.message ?? 'The authentication request failed.',
        context: response.error.code === undefined ? undefined : { code: response.error.code },
      });
    }

    if (response.data === null) {
      throw new Error('The authentication request returned no data.');
    }

    return { success: true, data: response.data };
  } catch (error: unknown) {
    return handleError<Data>(error);
  }
};

export const validateAuthResponse = <Data extends object>(
  response: UnvalidatedAuthApiResponse,
  schema: z.ZodType<Data>,
): AuthApiResponse<Data> =>
  response.error !== null || response.data === null
    ? { data: null, error: response.error }
    : { data: schema.parse(response.data), error: null };
