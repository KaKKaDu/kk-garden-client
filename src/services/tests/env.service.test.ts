import { afterEach, describe, expect, it, jest } from '@jest/globals';

const keys = ['NEXT_PUBLIC_API_BASE_URL', 'NEXT_PUBLIC_SITE_URL'] as const;
const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const setEnv = (values: Partial<Record<(typeof keys)[number], string>>): void => {
  for (const key of keys) {
    if (values[key] === undefined) delete process.env[key];
    else process.env[key] = values[key];
  }
};

// The service reads process.env when it is loaded, so each test loads a fresh copy.
const loadService = async (values: Partial<Record<(typeof keys)[number], string>>) => {
  setEnv(values);
  jest.resetModules();
  const { EnvService } = await import('@/services/env/env.service');
  return new EnvService();
};
const valid = {
  NEXT_PUBLIC_API_BASE_URL: 'https://api.example.com',
  NEXT_PUBLIC_SITE_URL: 'https://example.com',
};

describe('EnvService', () => {
  afterEach(() => {
    setEnv(saved as Record<string, string>);
  });

  it('returns each configured value', async () => {
    const service = await loadService(valid);

    expect(service.getRawEnvValue('NEXT_PUBLIC_API_BASE_URL')).toEqual({
      success: true,
      data: { value: 'https://api.example.com' },
    });
    expect(service.getRawEnvValue('NEXT_PUBLIC_SITE_URL').data?.value).toBe('https://example.com');
  });

  it('keeps the values read at load time', async () => {
    const service = await loadService(valid);
    process.env.NEXT_PUBLIC_API_BASE_URL = 'https://changed.example.com';

    expect(service.getRawEnvValue('NEXT_PUBLIC_API_BASE_URL').data?.value).toBe(
      'https://api.example.com',
    );
  });

  it('fails for every variable when one is missing', async () => {
    const service = await loadService({ NEXT_PUBLIC_API_BASE_URL: valid.NEXT_PUBLIC_API_BASE_URL });

    expect(service.getRawEnvValue('NEXT_PUBLIC_API_BASE_URL').success).toBe(false);
    expect(service.getRawEnvValue('NEXT_PUBLIC_SITE_URL').success).toBe(false);
  });

  it('fails when a value is not a plain origin', async () => {
    const service = await loadService({ ...valid, NEXT_PUBLIC_SITE_URL: 'https://example.com/a' });

    const result = service.getRawEnvValue('NEXT_PUBLIC_API_BASE_URL');

    expect(result.success ? null : result.errors[0].message).toContain(
      'NEXT_PUBLIC_SITE_URL must be an absolute HTTP or HTTPS origin.',
    );
  });

  it('returns the error as data and does not throw, even for an empty value', async () => {
    const missing = await loadService({});
    const empty = await loadService({ ...valid, NEXT_PUBLIC_API_BASE_URL: '' });

    expect(() => missing.getRawEnvValue('NEXT_PUBLIC_SITE_URL')).not.toThrow();
    expect(empty.getRawEnvValue('NEXT_PUBLIC_API_BASE_URL').success).toBe(false);
  });
});
