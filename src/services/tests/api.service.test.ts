import { describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { ApiService } from '@/services/api/api.service';
import type { EnvValueResult } from '@/services/env/env.types';

const createService = (result: EnvValueResult) => {
  const getRawEnvValue = jest.fn<(variable: string) => EnvValueResult>(() => result);
  return { service: new ApiService({ getRawEnvValue } as never), getRawEnvValue };
};
const withBase = (value: string | null) =>
  createService({ success: true, data: { value } }).service;
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('ApiService.getUrl', () => {
  it('joins the path to the configured API origin', () => {
    const { service, getRawEnvValue } = createService({
      success: true,
      data: { value: 'https://api.example.com' },
    });

    expect(service.getUrl('/generate')).toEqual({
      success: true,
      data: 'https://api.example.com/generate',
    });
    expect(getRawEnvValue).toHaveBeenCalledWith('NEXT_PUBLIC_API_BASE_URL');
  });

  it('removes any number of leading slashes and keeps the query', () => {
    const service = withBase('https://api.example.com');

    expect(service.getUrl('///garden?page=2').data).toBe('https://api.example.com/garden?page=2');
    expect(service.getUrl('').data).toBe('https://api.example.com/');
  });

  it('keeps a protocol-relative path on the API origin', () => {
    expect(withBase('https://api.example.com').getUrl('//evil.example/x').data).toBe(
      'https://api.example.com/evil.example/x',
    );
  });

  it('refuses a path that points to another origin', () => {
    expect(messageOf(withBase('https://api.example.com').getUrl('https://evil.example/x'))).toBe(
      'API paths must resolve to the configured API origin.',
    );
  });

  it('fails when the base URL is not configured', () => {
    expect(messageOf(withBase(null).getUrl('/generate'))).toBe(
      'NEXT_PUBLIC_API_BASE_URL must be configured before calling the API.',
    );
  });

  it('passes the env error on, with a fallback message', () => {
    const withError = createService({
      success: false,
      errors: [new AppError({ status: 500, message: 'Invalid env' })],
    }).service;
    const withoutError = createService({ success: false, errors: [] }).service;

    expect(messageOf(withError.getUrl('/x'))).toBe('Invalid env');
    expect(messageOf(withoutError.getUrl('/x'))).toBe('API environment lookup failed.');
  });
});
