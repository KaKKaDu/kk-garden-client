'use client';

import type { SuccessDataAny } from '@kk-garden/shared/errors';
import type { AuthRepository } from './auth.repository';
import type {
  AddPasskeyData,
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

export class AuthService {
  public constructor(private readonly authRepository: AuthRepository) {}

  public sendSignInOtp(email: string): Promise<SuccessDataAny<SendSignInOtpData>> {
    return this.authRepository.sendSignInOtp(email);
  }

  public signInWithEmailOtp(
    email: string,
    otp: string,
  ): Promise<SuccessDataAny<SignInWithEmailOtpData>> {
    return this.authRepository.signInWithEmailOtp(email, otp);
  }

  public signInWithSocial(
    provider: SocialAuthProvider,
    callbackURL: string,
  ): Promise<SuccessDataAny<SignInWithSocialData>> {
    return this.authRepository.signInWithSocial(provider, callbackURL);
  }

  public signInWithPasskey(): Promise<SuccessDataAny<SignInWithPasskeyData>> {
    return this.authRepository.signInWithPasskey();
  }

  public addPasskey(): Promise<SuccessDataAny<AddPasskeyData>> {
    return this.authRepository.addPasskey();
  }

  public listPasskeys(): Promise<SuccessDataAny<PasskeyListData>> {
    return this.authRepository.listPasskeys();
  }

  public renamePasskey(id: string, name: string): Promise<SuccessDataAny<RenamePasskeyData>> {
    return this.authRepository.renamePasskey(id, name);
  }

  public deletePasskey(id: string): Promise<SuccessDataAny<DeletePasskeyData>> {
    return this.authRepository.deletePasskey(id);
  }

  public signOut(): Promise<SuccessDataAny<SignOutData>> {
    return this.authRepository.signOut();
  }
}
