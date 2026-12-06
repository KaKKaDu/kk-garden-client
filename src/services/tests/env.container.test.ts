import { describe, expect, it } from '@jest/globals';
import { getEnvService } from '@/services/env/env.container';
import { EnvService } from '@/services/env/env.service';

describe('getEnvService', () => {
  it('returns a EnvService', () => {
    expect(getEnvService()).toBeInstanceOf(EnvService);
  });

  it('returns the same instance every time', () => {
    expect(getEnvService()).toBe(getEnvService());
  });
});
