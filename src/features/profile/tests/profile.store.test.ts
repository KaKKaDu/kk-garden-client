import { beforeEach, describe, expect, it } from '@jest/globals';
import { useProfileStore } from '@/features/profile/store/profile.store';
import { configuredProfile, newProfile } from './profile-fixtures';

describe('useProfileStore', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile: null });
  });

  it('starts without a profile', () => {
    expect(useProfileStore.getInitialState().profile).toBeNull();
  });

  it('stores a profile', () => {
    useProfileStore.getState().setProfile(configuredProfile);

    expect(useProfileStore.getState().profile).toBe(configuredProfile);
  });

  it('replaces the stored profile', () => {
    useProfileStore.getState().setProfile(configuredProfile);
    useProfileStore.getState().setProfile(newProfile);

    expect(useProfileStore.getState().profile).toBe(newProfile);
  });

  it('clears the profile', () => {
    useProfileStore.getState().setProfile(configuredProfile);
    useProfileStore.getState().setProfile(null);

    expect(useProfileStore.getState().profile).toBeNull();
  });

  it('tells subscribers about changes', () => {
    const seen: unknown[] = [];
    const unsubscribe = useProfileStore.subscribe((state) => seen.push(state.profile));

    useProfileStore.getState().setProfile(newProfile);
    unsubscribe();
    useProfileStore.getState().setProfile(null);

    expect(seen).toEqual([newProfile]);
  });
});
