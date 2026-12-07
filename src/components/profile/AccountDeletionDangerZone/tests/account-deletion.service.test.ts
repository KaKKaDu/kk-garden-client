import { describe, expect, it, jest } from '@jest/globals';
import { AccountDeletionService } from '@/services/account-deletion/account-deletion.service';
import { ok } from './account-deletion-fixtures';

describe('AccountDeletionService', () => {
  it('passes the deletion to the repository', async () => {
    const deleteAccount = jest.fn<(request: { confirmation: string }) => Promise<unknown>>(
      async () => ok({ success: true as const }),
    );
    const service = new AccountDeletionService({ deleteAccount } as never);

    expect(await service.deleteAccount({ confirmation: 'DELETE' })).toEqual(ok({ success: true }));
    expect(deleteAccount).toHaveBeenCalledWith({ confirmation: 'DELETE' });
  });
});
