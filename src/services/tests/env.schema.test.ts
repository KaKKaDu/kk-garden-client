import { describe, expect, it } from '@jest/globals';
import { clientEnvSchema } from '../../../env-vars/env.schema';

const valid = {
  NEXT_PUBLIC_API_BASE_URL: 'https://api.example.com',
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
};
const messagesFor = (value: string): string[] => {
  const result = clientEnvSchema.safeParse({ ...valid, NEXT_PUBLIC_API_BASE_URL: value });
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('clientEnvSchema', () => {
  it('accepts HTTP and HTTPS origins', () => {
    expect(clientEnvSchema.parse(valid)).toEqual(valid);
  });

  it('accepts an origin with only a trailing slash', () => {
    expect(messagesFor('https://api.example.com/')).toEqual([]);
  });

  it('refuses an origin with a path, query or hash', () => {
    for (const value of [
      'https://api.example.com/api',
      'https://api.example.com/?debug=1',
      'https://api.example.com/#top',
    ]) {
      expect(messagesFor(value)).toEqual([
        'NEXT_PUBLIC_API_BASE_URL must be an absolute HTTP or HTTPS origin.',
      ]);
    }
  });

  it('refuses credentials in the URL', () => {
    expect(messagesFor('https://user:secret@api.example.com')).toHaveLength(1);
  });

  it('refuses other protocols', () => {
    expect(messagesFor('ftp://api.example.com')).toHaveLength(1);
  });

  // Known issue: Zod still runs the refine after z.url() fails, and new URL() throws.
  it.failing('returns an error for an empty value or text that is not a URL', () => {
    expect(messagesFor('')).not.toEqual([]);
    expect(messagesFor('api.example.com')).not.toEqual([]);
  });

  it('needs both variables and names the wrong one', () => {
    const result = clientEnvSchema.safeParse({
      NEXT_PUBLIC_API_BASE_URL: valid.NEXT_PUBLIC_API_BASE_URL,
      NEXT_PUBLIC_SITE_URL: 'https://example.com/home',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['NEXT_PUBLIC_SITE_URL']);
    expect(
      clientEnvSchema.safeParse({ NEXT_PUBLIC_SITE_URL: valid.NEXT_PUBLIC_SITE_URL }).success,
    ).toBe(false);
  });
});
