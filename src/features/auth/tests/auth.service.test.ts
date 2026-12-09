import { describe, expect, it, jest } from '@jest/globals';
import { AuthService } from '@/services/auth/auth.service';

const createService = () => {
  const result = (name: string) =>
    jest.fn(async (...args: unknown[]) => ({ success: true, data: { name, args } }));
  const repository = {
    sendSignInOtp: result('send'),
    signInWithEmailOtp: result('otp'),
    signInWithSocial: result('social'),
    signInWithPasskey: result('passkey'),
    addPasskey: result('addPasskey'),
    listPasskeys: result('listPasskeys'),
    renamePasskey: result('renamePasskey'),
    deletePasskey: result('deletePasskey'),
    signOut: result('signOut'),
  };
  return { service: new AuthService(repository as never), repository };
};

describe('AuthService', () => {
  it('passes the email for a sign-in code', async () => {
    const { service, repository } = createService();

    expect((await service.sendSignInOtp('a@b.c')).data).toEqual({ name: 'send', args: ['a@b.c'] });
    expect(repository.sendSignInOtp).toHaveBeenCalledWith('a@b.c');
  });

  it('passes the email and code', async () => {
    const { service, repository } = createService();

    await service.signInWithEmailOtp('a@b.c', '123456');

    expect(repository.signInWithEmailOtp).toHaveBeenCalledWith('a@b.c', '123456');
  });

  it('passes the provider and callback URL', async () => {
    const { service, repository } = createService();

    await service.signInWithSocial('google', 'https://garden.test/');

    expect(repository.signInWithSocial).toHaveBeenCalledWith('google', 'https://garden.test/');
  });

  it('passes passkey management on', async () => {
    const { service, repository } = createService();

    await service.addPasskey();
    await service.listPasskeys();
    await service.renamePasskey('pk-1', 'Phone');
    await service.deletePasskey('pk-1');

    expect(repository.addPasskey).toHaveBeenCalledTimes(1);
    expect(repository.listPasskeys).toHaveBeenCalledTimes(1);
    expect(repository.renamePasskey).toHaveBeenCalledWith('pk-1', 'Phone');
    expect(repository.deletePasskey).toHaveBeenCalledWith('pk-1');
  });

  it('passes passkey sign-in and sign-out on', async () => {
    const { service, repository } = createService();

    await service.signInWithPasskey();
    await service.signOut();

    expect(repository.signInWithPasskey).toHaveBeenCalledTimes(1);
    expect(repository.signOut).toHaveBeenCalledTimes(1);
  });

  it('returns a failure unchanged', async () => {
    const { service, repository } = createService();
    const failure = { success: false, errors: [new Error('down')] };
    repository.signOut.mockResolvedValueOnce(failure as never);

    expect(await service.signOut()).toBe(failure);
  });
});
