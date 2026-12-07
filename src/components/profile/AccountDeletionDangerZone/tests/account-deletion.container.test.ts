import { describe, expect, it } from '@jest/globals';
import { getAccountDeletionService } from '@/services/account-deletion/account-deletion.container';
import { AccountDeletionService } from '@/services/account-deletion/account-deletion.service';

describe('getAccountDeletionService', () => {
  it('returns one AccountDeletionService', () => {
    expect(getAccountDeletionService()).toBeInstanceOf(AccountDeletionService);
    expect(getAccountDeletionService()).toBe(getAccountDeletionService());
  });
});
