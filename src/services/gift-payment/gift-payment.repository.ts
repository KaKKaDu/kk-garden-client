'use client';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import {
  CreateGardenGiftPaymentRequestSchema,
  ErrorSchema,
  GardenGiftHistoryQuerySchema,
  GardenGiftHistoryResponseSchema,
  GardenPaymentResponseSchema,
  type CreateGardenGiftPaymentRequest,
  type GardenGiftHistoryQuery,
  type GardenGiftHistoryResponse,
  type GardenPaymentResponse,
} from '@kk-garden/shared/schemas';
import type { ZodType } from 'zod';
import type { ApiService } from '@/services/api/api.service';
import type { ApiUrlResult } from '@/services/api/api.types';
import type { GiftPaymentHistoryResult, GiftPaymentResult } from './gift-payment.types';

type GiftPaymentRequestOptions = {
  body?: object;
  query?: GardenGiftHistoryQuery;
};

export class GiftPaymentRepository {
  public constructor(private readonly apiService: ApiService) {}

  public createGiftPayment(request: CreateGardenGiftPaymentRequest): Promise<GiftPaymentResult> {
    try {
      const validatedRequest: CreateGardenGiftPaymentRequest =
        CreateGardenGiftPaymentRequestSchema.parse(request);

      return this.request('/payments/gifts', 'POST', GardenPaymentResponseSchema, {
        body: validatedRequest,
      });
    } catch (error: unknown) {
      return Promise.resolve(handleError<GardenPaymentResponse>(error));
    }
  }

  public confirmMockGiftPayment(paymentId: string): Promise<GiftPaymentResult> {
    return this.request(
      `/payments/${encodeURIComponent(paymentId)}/mock-confirm`,
      'POST',
      GardenPaymentResponseSchema,
    );
  }

  public retryGiftInvitation(paymentId: string): Promise<GiftPaymentResult> {
    return this.request(
      `/payments/${encodeURIComponent(paymentId)}/invitation/retry`,
      'POST',
      GardenPaymentResponseSchema,
    );
  }

  public listGiftHistory(query: GardenGiftHistoryQuery): Promise<GiftPaymentHistoryResult> {
    try {
      const validatedQuery: GardenGiftHistoryQuery = GardenGiftHistoryQuerySchema.parse(query);
      return this.request(
        '/payments/gifts',
        'GET',
        GardenGiftHistoryResponseSchema,
        { query: validatedQuery },
      );
    } catch (error: unknown) {
      return Promise.resolve(handleError<GardenGiftHistoryResponse>(error));
    }
  }

  private async request<Data extends object>(
    path: string,
    method: 'GET' | 'POST',
    schema: ZodType<Data>,
    options: GiftPaymentRequestOptions = {},
  ): Promise<SuccessDataAny<Data>> {
    try {
      const urlResult: ApiUrlResult = this.apiService.getUrl(path);

      if (!urlResult.success) {
        throw new Error(urlResult.errors[0]?.message ?? 'Gift payment URL resolution failed.');
      }

      if (urlResult.data === undefined) {
        throw new Error('Gift payment URL resolution returned no data.');
      }

      const url: URL = new URL(urlResult.data);
      if (options.query !== undefined) {
        const query: GardenGiftHistoryQuery = GardenGiftHistoryQuerySchema.parse(
          options.query,
        );
        url.search = new URLSearchParams({
          page: String(query.page),
          pageSize: String(query.pageSize),
        }).toString();
      }

      const response: Response = await fetch(url.toString(), {
        method,
        credentials: 'include',
        cache: 'no-store',
        ...(options.body === undefined
          ? {}
          : {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(options.body),
            }),
      });

      const responseBody: unknown = await response.json();
      if (!response.ok) {
        const errorResponse = ErrorSchema.safeParse(responseBody);
        throw new Error(
          errorResponse.success
            ? errorResponse.data.message
            : `The gift payment request failed (${response.status}).`,
        );
      }

      const data: Data = schema.parse(responseBody);

      return { success: true, data };
    } catch (error: unknown) {
      return handleError<Data>(error);
    }
  }
}
