import { create } from 'zustand';
import type { OwnershipStatus } from '@/features/ownership/constants/ownership-status.constants';
import type { OwnershipCheckData } from '@/services/ownership-check/ownership-check.types';

type OwnershipStore = {
  status: OwnershipStatus;
  userId: string | null;
  error: string | null;
  checkRequest: number;
  setLoading: (userId: string) => void;
  setCheck: (userId: string, check: OwnershipCheckData) => void;
  setAssigned: (userId: string) => void;
  setError: (userId: string, error: string) => void;
  retryCheck: () => void;
  reset: () => void;
};

const initialOwnershipState = {
  status: 'idle' as const,
  userId: null,
  error: null,
};

export const useOwnershipStore = create<OwnershipStore>((set) => ({
  ...initialOwnershipState,
  checkRequest: 0,
  setLoading: (userId: string): void => set({ status: 'loading', userId, error: null }),
  setCheck: (userId: string, check: OwnershipCheckData): void =>
    set({
      status: check.ownershipExists.status === 'success' ? 'assigned' : 'not-assigned',
      userId,
      error: null,
    }),
  setAssigned: (userId: string): void => set({ status: 'assigned', userId, error: null }),
  setError: (userId: string, error: string): void => set({ status: 'error', userId, error }),
  retryCheck: (): void => set((state) => ({ checkRequest: state.checkRequest + 1 })),
  reset: (): void => set(initialOwnershipState),
}));
