export const accountDeletionConfirmation = 'DELETE' as const;

export const accountDeletionStaleSessionStatus = 403 as const;

export const accountDeletionErrorMessages = {
  delete: 'Could not delete the account. Please try again.',
  invalidResponse: 'The server did not confirm account deletion.',
  signOut: 'Could not sign you out. Please try again.',
} as const;
