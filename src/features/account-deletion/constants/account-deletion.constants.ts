export const accountDeletionConfirmation = 'DELETE' as const;

export const accountDeletionErrorMessages = {
  delete: 'Could not delete the account. Please try again.',
  invalidResponse: 'The server did not confirm account deletion.',
} as const;
