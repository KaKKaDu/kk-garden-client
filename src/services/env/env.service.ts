import { handleError } from '@kk-garden/shared/errors';
import { clientEnvSchema, type ClientEnvVariable } from '../../../env-vars/env.schema';
import type { EnvValueResult } from './env.types';

const clientEnvValues: Record<ClientEnvVariable, string | undefined> = {
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
};
const parsedClientEnv = clientEnvSchema.safeParse(clientEnvValues);

export class EnvService {
  public getRawEnvValue(variable: ClientEnvVariable): EnvValueResult {
    try {
      if (!parsedClientEnv.success) {
        throw new Error(parsedClientEnv.error.message);
      }

      return { success: true, data: { value: parsedClientEnv.data[variable] ?? null } };
    } catch (error: unknown) {
      return handleError(error);
    }
  }
}
