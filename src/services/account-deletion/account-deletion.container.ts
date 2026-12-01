import { getApiService } from '@/services/api/api.container';
import { AccountDeletionRepository } from './account-deletion.repository';
import { AccountDeletionService } from './account-deletion.service';

const accountDeletionRepository: AccountDeletionRepository = new AccountDeletionRepository(
  getApiService(),
);
const accountDeletionService: AccountDeletionService = new AccountDeletionService(
  accountDeletionRepository,
);

export const getAccountDeletionService = (): AccountDeletionService => accountDeletionService;
