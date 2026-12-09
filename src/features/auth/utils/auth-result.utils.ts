import type { SuccessDataAny } from '@kk-garden/shared/errors';

export const getAuthOperationErrorMessage = <Data extends object>(
  result: SuccessDataAny<Data>,
  fallbackMessage: string,
): string | null => {
  if (result.success) {
    return null;
  }

  return result.errors[0]?.message ?? fallbackMessage;
};

export const getAuthOperationErrorCode = <Data extends object>(
  result: SuccessDataAny<Data>,
): string | null => {
  if (result.success) {
    return null;
  }

  const context: unknown = result.errors[0]?.context;
  const code: unknown =
    typeof context === 'object' && context !== null && 'code' in context ? context.code : null;

  return typeof code === 'string' ? code : null;
};
