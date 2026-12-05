export const sharedGardenViewStatuses = ['loading', 'denied', 'error', 'success'] as const;

export type SharedGardenViewStatus = (typeof sharedGardenViewStatuses)[number];
