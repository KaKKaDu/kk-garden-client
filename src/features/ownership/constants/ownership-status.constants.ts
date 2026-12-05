export const ownershipStatuses = ['idle', 'loading', 'assigned', 'not-assigned', 'error'] as const;

export type OwnershipStatus = (typeof ownershipStatuses)[number];
