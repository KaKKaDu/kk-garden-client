'use client';

import { AppError, handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import {
  DeleteAccountRequestSchema,
  DeleteAccountResponseSchema,
  ErrorSchema,
  type DeleteAccountRequest,
  type DeleteAccountResponse,
} from '@kk-garden/shared/schemas';
import type { ZodType } from 'zod';
import type { ApiService } from '@/services/api/api.service';
import type { ApiUrlResult } from '@/services/api/api.types';
import type { AccountDeletionResult } from './account-deletion.types';

export class AccountDeletionRepository {
  public constructor(private readonly apiService: ApiService) {}

  public deleteAccount(request: DeleteAccountRequest): Promise<AccountDeletionResult> {
    try {
      const validatedRequest: DeleteAccountRequest = DeleteAccountRequestSchema.parse(request);
      return this.request('/account', 'DELETE', DeleteAccountResponseSchema, validatedRequest);
    } catch (error: unknown) {
      return Promise.resolve(handleError<DeleteAccountResponse>(error));
    }
  }

  private async request<Data extends object>(
    path: string,
    method: 'DELETE',
    schema: ZodType<Data>,
    body: object,
  ): Promise<SuccessDataAny<Data>> {
    try {
      const urlResult: ApiUrlResult = this.apiService.getUrl(path);

      if (!urlResult.success) {
        throw new Error(urlResult.errors[0]?.message ?? 'Account deletion URL resolution failed.');
      }
      if (urlResult.data === undefined) {
        throw new Error('Account deletion URL resolution returned no data.');
      }

      const response: Response = await fetch(urlResult.data, {
        method,
        credentials: 'include',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const responseBody: unknown = await response.json();

      if (!response.ok) {
        const errorResponse = ErrorSchema.safeParse(responseBody);
        throw new AppError({
          status: response.status,
          message: errorResponse.success
            ? errorResponse.data.message
            : `The account deletion request failed (${response.status}).`,
        });
      }

      const data: Data = schema.parse(responseBody);
      return { success: true, data };
    } catch (error: unknown) {
      return handleError<Data>(error);
    }
  }
}
