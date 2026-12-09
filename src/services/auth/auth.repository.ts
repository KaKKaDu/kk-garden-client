'use client';

import type { ApiService } from '@/services/api/api.service';
import {
  deletePasskeyResponseSchema,
  passkeyListSchema,
  renamePasskeyResponseSchema,
} from '@/features/auth/schemas/passkey.schemas';
import { executeAuthOperation, validateAuthResponse } from './auth.utils';
import type {
  AddPasskeyData,
  AuthOperationResult,
  DeletePasskeyData,
  PasskeyListData,
  RenamePasskeyData,
  SendSignInOtpData,
  SignInWithEmailOtpData,
  SignInWithPasskeyData,
  SignInWithSocialData,
  SignOutData,
  SocialAuthProvider,
} from './auth.types';

export class AuthRepository {
  public constructor(private readonly apiService: ApiService) {}

  public sendSignInOtp(email: string): AuthOperationResult<SendSignInOtpData> {
    return executeAuthOperation(this.apiService, (client) =>
      client.emailOtp.sendVerificationOtp({ email, type: 'sign-in' }),
    );
  }

  public signInWithEmailOtp(
    email: string,
    otp: string,
  ): AuthOperationResult<SignInWithEmailOtpData> {
    return executeAuthOperation(this.apiService, (client) =>
      client.signIn.emailOtp({ email, otp }),
    );
  }

  public signInWithSocial(
    provider: SocialAuthProvider,
    callbackURL: string,
  ): AuthOperationResult<SignInWithSocialData> {
    return executeAuthOperation(this.apiService, (client) =>
      client.signIn.social({ provider, callbackURL }),
    );
  }

  public signInWithPasskey(): AuthOperationResult<SignInWithPasskeyData> {
    return executeAuthOperation(this.apiService, (client) => client.signIn.passkey());
  }

  public addPasskey(): AuthOperationResult<AddPasskeyData> {
    return executeAuthOperation(this.apiService, (client) => client.passkey.addPasskey());
  }

  public listPasskeys(): AuthOperationResult<PasskeyListData> {
    return executeAuthOperation(this.apiService, async (client) =>
      validateAuthResponse(await client.passkey.listUserPasskeys(), passkeyListSchema),
    );
  }

  public renamePasskey(id: string, name: string): AuthOperationResult<RenamePasskeyData> {
    return executeAuthOperation(this.apiService, async (client) =>
      validateAuthResponse(
        await client.passkey.updatePasskey({ id, name }),
        renamePasskeyResponseSchema,
      ),
    );
  }

  public deletePasskey(id: string): AuthOperationResult<DeletePasskeyData> {
    return executeAuthOperation(this.apiService, async (client) =>
      validateAuthResponse(await client.passkey.deletePasskey({ id }), deletePasskeyResponseSchema),
    );
  }

  public signOut(): AuthOperationResult<SignOutData> {
    return executeAuthOperation(this.apiService, (client) => client.signOut());
  }
}
