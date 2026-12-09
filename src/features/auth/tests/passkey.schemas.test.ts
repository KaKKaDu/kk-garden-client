import { describe, expect, it } from '@jest/globals';
import {
  clientPasskeySchema,
  deletePasskeyResponseSchema,
  renamePasskeyResponseSchema,
} from '@/features/auth/schemas/passkey.schemas';

describe('passkey schemas', () => {
  it('keeps only the fields the client shows', () => {
    const passkey = clientPasskeySchema.parse({
      id: 'pk-1',
      name: 'Laptop',
      createdAt: '2026-12-09T00:00:00Z',
      publicKey: 'secret',
      credentialID: 'credential',
    });

    expect(passkey).toEqual({
      id: 'pk-1',
      name: 'Laptop',
      createdAt: new Date('2026-12-09T00:00:00Z'),
    });
  });

  it('accepts a missing or null name', () => {
    expect(clientPasskeySchema.safeParse({ id: 'a', createdAt: new Date() }).success).toBe(true);
    expect(
      clientPasskeySchema.safeParse({ id: 'a', name: null, createdAt: new Date() }).success,
    ).toBe(true);
  });

  it('rejects an empty id or an invalid date', () => {
    expect(clientPasskeySchema.safeParse({ id: '', createdAt: new Date() }).success).toBe(false);
    expect(clientPasskeySchema.safeParse({ id: 'a', createdAt: 'never' }).success).toBe(false);
  });

  it('parses the rename and delete answers', () => {
    expect(
      renamePasskeyResponseSchema.parse({ passkey: { id: 'a', createdAt: '2026-12-09' } }).passkey
        .id,
    ).toBe('a');
    expect(deletePasskeyResponseSchema.parse({ status: true })).toEqual({ status: true });
    expect(deletePasskeyResponseSchema.safeParse({}).success).toBe(false);
  });
});
