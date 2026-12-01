import type { SuccessDataAny } from '@kk-garden/shared/errors';
import type { DeleteAccountResponse } from '@kk-garden/shared/schemas';

export type AccountDeletionResult = SuccessDataAny<DeleteAccountResponse>;
