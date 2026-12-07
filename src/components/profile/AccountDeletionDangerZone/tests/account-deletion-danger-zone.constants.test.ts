import { describe, expect, it } from '@jest/globals';
import {
  accountDeletionConfirmation,
  accountDeletionStaleSessionStatus,
} from '@/components/profile/AccountDeletionDangerZone/account-deletion-danger-zone.constants';

describe('account deletion constants', () => {
  it('asks for DELETE and treats 403 as a stale session', () => {
    expect(accountDeletionConfirmation).toBe('DELETE');
    expect(accountDeletionStaleSessionStatus).toBe(403);
  });
});
