import 'server-only';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import {
  GardenViewResponseSchema,
  ProfileOwnerResponseSchema,
  type GardenViewResponse,
  type ProfileOwnerResponse,
} from '@kk-garden/shared/schemas';
import type { Nullable } from '@kk-garden/shared/types';
import type { ZodType } from 'zod';
import type { ApiService } from '@/services/api/api.service';
import type { ApiUrlResult } from '@/services/api/api.types';
import type { MetadataNameResult } from './metadata.types';

const hasCookie = (cookieHeader: Nullable<string>): cookieHeader is string =>
  !(cookieHeader === null || cookieHeader === undefined || cookieHeader.length === 0);

export class MetadataRepository {
  public constructor(private readonly apiService: ApiService) {}

  public async getProfileName(cookieHeader: Nullable<string>): Promise<MetadataNameResult> {
    if (!hasCookie(cookieHeader)) {
      return { success: true, data: { name: null } };
    }

    const profileResult: SuccessDataAny<ProfileOwnerResponse> = await this.request(
      '/profile',
      ProfileOwnerResponseSchema,
      cookieHeader,
    );

    if (!profileResult.success) {
      return { success: false, errors: profileResult.errors };
    }

    const profile: ProfileOwnerResponse | undefined = profileResult.data;
    const name: string | null = profile?.configured === true ? profile.displayName : null;

    return { success: true, data: { name } };
  }

  public async getSharedGardenOwnerName(
    grantId: string,
    cookieHeader: Nullable<string>,
  ): Promise<MetadataNameResult> {
    if (!hasCookie(cookieHeader)) {
      return { success: true, data: { name: null } };
    }

    const gardenResult: SuccessDataAny<GardenViewResponse> = await this.request(
      `/garden/${encodeURIComponent(grantId)}`,
      GardenViewResponseSchema,
      cookieHeader,
    );

    if (!gardenResult.success) {
      return { success: false, errors: gardenResult.errors };
    }

    return { success: true, data: { name: gardenResult.data?.profile.displayName ?? null } };
  }

  private async request<Data extends object>(
    path: string,
    schema: ZodType<Data>,
    cookieHeader: string,
  ): Promise<SuccessDataAny<Data>> {
    try {
      const urlResult: ApiUrlResult = this.apiService.getUrl(path);

      if (!urlResult.success) {
        throw new Error(urlResult.errors[0]?.message ?? 'Metadata URL resolution failed.');
      }

      if (urlResult.data === undefined) {
        throw new Error('Metadata URL resolution returned no data.');
      }

      const response: Response = await fetch(urlResult.data, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`The metadata request failed (${response.status}).`);
      }

      const responseBody: unknown = await response.json();
      const data: Data = schema.parse(responseBody);

      return { success: true, data };
    } catch (error: unknown) {
      return handleError<Data>(error);
    }
  }
}
