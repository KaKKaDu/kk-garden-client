import type { SuccessDataAny } from '@kk-garden/shared/errors';
import type { VerifyRootResponse } from '@kk-garden/shared/schemas';

export type OwnershipCheckResult = SuccessDataAny<VerifyRootResponse>;
export type OwnershipCheckData = VerifyRootResponse['data'];
