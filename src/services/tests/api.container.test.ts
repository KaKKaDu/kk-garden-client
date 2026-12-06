import { describe, expect, it } from '@jest/globals';
import { getApiService } from '@/services/api/api.container';
import { ApiService } from '@/services/api/api.service';

describe('getApiService', () => {
  it('returns a ApiService', () => {
    expect(getApiService()).toBeInstanceOf(ApiService);
  });

  it('returns the same instance every time', () => {
    expect(getApiService()).toBe(getApiService());
  });
});
