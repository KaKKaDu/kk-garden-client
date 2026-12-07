import { AppError } from '@kk-garden/shared/errors';
import type { GardenShareListResponse, GardenShareLookupResponse } from '@kk-garden/shared/schemas';

export const lookupCode = 'ABCDEFGHJKMNPQRS';
export const ownLookupCode = 'SRQPNMKJHGFEDCBA';

export const profileCard = (
  fields: Partial<GardenShareLookupResponse> = {},
): GardenShareLookupResponse => ({
  displayName: 'Ivy Owner',
  avatar: null,
  targetHasAccessToRequesterGarden: false,
  requesterHasAccessToTargetGarden: false,
  requesterHasPendingRequestToTarget: false,
  ...fields,
});

export const entry = (id: string, displayName = `Person ${id}`) => ({
  id,
  displayName,
  avatar: null,
  createdAt: '2026-12-07T09:00:00.000Z',
});

export const listPage = (
  ids: string[],
  page = 1,
  hasNextPage = false,
): GardenShareListResponse => ({
  items: ids.map((id) => entry(id)),
  page,
  pageSize: 50,
  hasNextPage,
});

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});

export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
