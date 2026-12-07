import { describe, expect, it, jest } from '@jest/globals';
import { GardenSharingService } from '@/services/garden-sharing/garden-sharing.service';

const methods = [
  'lookupProfileCard',
  'getGardenViewByGrantId',
  'createRequest',
  'listRequests',
  'acceptRequest',
  'declineRequest',
  'cancelRequest',
  'listGrants',
  'revokeGrant',
] as const;
const repository = Object.fromEntries(
  methods.map((name) => [name, jest.fn(async (argument: unknown) => ({ name, argument }))]),
);
const service = new GardenSharingService(repository as never);
const query = { direction: 'incoming' as const, page: 1, pageSize: 50 };

describe('GardenSharingService', () => {
  it('passes lookups and requests to the repository', async () => {
    expect(await service.lookupProfileCard('CODE')).toEqual({
      name: 'lookupProfileCard',
      argument: 'CODE',
    });
    expect(await service.createRequest('CODE')).toEqual({
      name: 'createRequest',
      argument: 'CODE',
    });
  });

  it('passes list queries to the repository', async () => {
    expect(await service.listRequests(query)).toEqual({ name: 'listRequests', argument: query });
    expect(await service.listGrants(query)).toEqual({ name: 'listGrants', argument: query });
  });

  it('passes request actions to the repository', async () => {
    expect(await service.acceptRequest('r-1')).toEqual({ name: 'acceptRequest', argument: 'r-1' });
    expect(await service.declineRequest('r-1')).toEqual({
      name: 'declineRequest',
      argument: 'r-1',
    });
    expect(await service.cancelRequest('r-1')).toEqual({ name: 'cancelRequest', argument: 'r-1' });
  });

  it('passes grant actions and garden views to the repository', async () => {
    expect(await service.revokeGrant('g-1')).toEqual({ name: 'revokeGrant', argument: 'g-1' });
    expect(await service.getGardenViewByGrantId('g-1')).toEqual({
      name: 'getGardenViewByGrantId',
      argument: 'g-1',
    });
  });
});
