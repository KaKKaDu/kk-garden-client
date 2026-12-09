export const passkeyStaleSessionStatus: number = 403;

export const passkeyNameMaxLength: number = 50;

export const passkeyCancelledErrorCodes = [
  'ERROR_CEREMONY_ABORTED',
  'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY',
  'AUTH_CANCELLED',
] as const;

export const passkeyAlreadyAddedErrorCode: string = 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED';
