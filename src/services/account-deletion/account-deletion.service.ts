'use client';

import type { DeleteAccountRequest } from '@kk-garden/shared/schemas';
import type { AccountDeletionRepository } from './account-deletion.repository';
import type { AccountDeletionResult } from './account-deletion.types';

export class AccountDeletionService {
  public constructor(private readonly accountDeletionRepository: AccountDeletionRepository) {}

  public deleteAccount(request: DeleteAccountRequest): Promise<AccountDeletionResult> {
    return this.accountDeletionRepository.deleteAccount(request);
  }
}
