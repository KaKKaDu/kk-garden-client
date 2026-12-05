import { create } from 'zustand';
import type { OwnershipStatus } from '@/features/ownership/constants/ownership-status.constants';
import type { OwnershipCheckData } from '@/services/ownership-check/ownership-check.types';

type OwnershipStore = {
  status: OwnershipStatus;
  userId: string | null;
  check: OwnershipCheckData | null;
  error: string | null;
  setLoading: (userId: string) => void;
  setCheck: (userId: string, check: OwnershipCheckData) => void;
  setAssigned: (userId: string) => void;
  setError: (userId: string, error: string) => void;
  reset: () => void;
};

const initialOwnershipState = {
  status: 'idle' as const,
  userId: null,
  check: null,
  error: null,
};

export const useOwnershipStore = create<OwnershipStore>((set) => ({
  ...initialOwnershipState,
  setLoading: (userId: string): void =>
    set({ status: 'loading', userId, check: null, error: null }),
  setCheck: (userId: string, check: OwnershipCheckData): void =>
    set({
      status: check.ownershipExists.status === 'success' ? 'assigned' : 'not-assigned',
      userId,
      check,
      error: null,
    }),
  setAssigned: (userId: string): void =>
    set({ status: 'assigned', userId, check: null, error: null }),
  setError: (userId: string, error: string): void =>
    set({ status: 'error', userId, check: null, error }),
  reset: (): void => set(initialOwnershipState),
}));
