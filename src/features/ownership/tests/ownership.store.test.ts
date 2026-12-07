import { beforeEach, describe, expect, it } from '@jest/globals';
import { useOwnershipStore } from '@/features/ownership/store/ownership.store';
import { verifyResponse } from './ownership-fixtures';

const state = () => useOwnershipStore.getState();

describe('useOwnershipStore', () => {
  beforeEach(() => {
    useOwnershipStore.setState({ status: 'idle', userId: null, error: null, checkRequest: 0 });
  });

  it('starts idle without a user', () => {
    expect(useOwnershipStore.getInitialState()).toMatchObject({
      status: 'idle',
      userId: null,
      error: null,
      checkRequest: 0,
    });
  });

  it('marks a check as loading for a user and clears the error', () => {
    state().setError('user-1', 'Failed');
    state().setLoading('user-2');

    expect(state()).toMatchObject({ status: 'loading', userId: 'user-2', error: null });
  });

  it('turns a check result into assigned or not assigned', () => {
    state().setCheck('user-1', verifyResponse('success').data);
    expect(state().status).toBe('assigned');

    state().setCheck('user-1', verifyResponse('failed').data);
    expect(state().status).toBe('not-assigned');

    state().setCheck('user-1', verifyResponse('blocked').data);
    expect(state().status).toBe('not-assigned');
  });

  it('marks a user as assigned', () => {
    state().setAssigned('user-1');

    expect(state()).toMatchObject({ status: 'assigned', userId: 'user-1' });
  });

  it('stores an error for a user', () => {
    state().setError('user-1', 'Could not check account ownership.');

    expect(state()).toMatchObject({
      status: 'error',
      userId: 'user-1',
      error: 'Could not check account ownership.',
    });
  });

  it('counts retry requests and keeps the count on reset', () => {
    state().retryCheck();
    state().retryCheck();
    state().setAssigned('user-1');

    state().reset();

    expect(state()).toMatchObject({ status: 'idle', userId: null, error: null, checkRequest: 2 });
  });
});
