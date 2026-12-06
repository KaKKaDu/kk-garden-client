import { beforeEach, describe, expect, it, jest } from '@jest/globals';

type Operation = (client: unknown) => Promise<unknown>;
const executeAuthOperation = jest.fn(async (_api: unknown, operation: Operation) => ({
  success: true,
  data: await operation(client),
}));
jest.unstable_mockModule('@/services/auth/auth.utils', () => ({ executeAuthOperation }));

const call = (name: string) => jest.fn(async (...args: unknown[]) => ({ name, args }));
const client = {
  emailOtp: { sendVerificationOtp: call('sendVerificationOtp') },
  signIn: { emailOtp: call('emailOtp'), social: call('social'), passkey: call('passkey') },
  signOut: call('signOut'),
};

const { AuthRepository } = await import('@/services/auth/auth.repository');
const api = { id: 'api' } as never;

describe('AuthRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('asks for a sign-in code', async () => {
    const result = await new AuthRepository(api).sendSignInOtp('rose@example.com');

    expect(client.emailOtp.sendVerificationOtp).toHaveBeenCalledWith({
      email: 'rose@example.com',
      type: 'sign-in',
    });
    expect(executeAuthOperation.mock.calls[0][0]).toBe(api);
    expect(result.success).toBe(true);
  });

  it('signs in with the email and code', async () => {
    await new AuthRepository(api).signInWithEmailOtp('rose@example.com', '123456');

    expect(client.signIn.emailOtp).toHaveBeenCalledWith({
      email: 'rose@example.com',
      otp: '123456',
    });
  });

  it('starts a social sign-in with the callback URL', async () => {
    await new AuthRepository(api).signInWithSocial('github', 'https://garden.test/');

    expect(client.signIn.social).toHaveBeenCalledWith({
      provider: 'github',
      callbackURL: 'https://garden.test/',
    });
  });

  it('signs in with a passkey', async () => {
    await new AuthRepository(api).signInWithPasskey();

    expect(client.signIn.passkey).toHaveBeenCalledWith();
  });

  it('signs out', async () => {
    await new AuthRepository(api).signOut();

    expect(client.signOut).toHaveBeenCalledWith();
  });

  it('passes a failed operation on', async () => {
    const failure = { success: false, errors: [new Error('Invalid OTP')] };
    executeAuthOperation.mockResolvedValueOnce(failure as never);

    expect(await new AuthRepository(api).signInWithEmailOtp('a@b.c', '000000')).toBe(failure);
  });
});
