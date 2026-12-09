/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createAuthState, fail, type AuthState } from './auth-mocks';

let auth: AuthState;
const onErrorChange = jest.fn<(message: string | null) => void>();
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));

const { EmailOtpSignInForm } =
  await import('@/components/sign-in/EmailOtpSignInForm/EmailOtpSignInForm');

const type = (label: string, value: string): void => {
  fireEvent.input(screen.getByLabelText(label), { target: { value } });
};
const press = async (name: string): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
const requestCode = async (email: string = 'rose@example.com'): Promise<void> => {
  type('Email address', email);
  await press('Continue with email');
};

describe('EmailOtpSignInForm', () => {
  beforeEach(() => {
    auth = createAuthState();
    onErrorChange.mockClear();
  });

  it('asks for an email address first', () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);

    expect(screen.getByLabelText('Email address').getAttribute('type')).toBe('email');
    expect(screen.queryByLabelText('Verification code')).toBeNull();
  });

  it('refuses an invalid email without calling the server', async () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);

    await requestCode('not-an-email');

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address.');
    expect(screen.getByLabelText('Email address').getAttribute('aria-invalid')).toBe('true');
    expect(auth.sendSignInOtp).not.toHaveBeenCalled();
  });

  it('sends a code and moves to the code step', async () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);

    await requestCode();

    expect(auth.sendSignInOtp).toHaveBeenCalledWith('rose@example.com');
    expect(screen.getByText('rose@example.com')).toBeTruthy();
    expect(screen.getByLabelText('Verification code').getAttribute('maxlength')).toBe('6');
    expect(screen.getByRole('status').textContent).toBe(
      'If this address is registered, a sign-in code has been sent.',
    );
  });

  it('stays on the email step when sending fails', async () => {
    auth.sendSignInOtp.mockResolvedValue(fail());
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);

    await requestCode();

    expect(onErrorChange).toHaveBeenLastCalledWith(
      'We could not send a sign-in code. Please try again.',
    );
    expect(screen.queryByLabelText('Verification code')).toBeNull();
  });

  it('checks the code format before verifying', async () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);
    await requestCode();

    type('Verification code', '12ab');
    await press('Verify and sign in');

    expect(screen.getByRole('alert').textContent).toBe('Enter the 6-digit code.');
    expect(auth.signInWithEmailOtp).not.toHaveBeenCalled();
  });

  it('verifies the code with the saved email', async () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);
    await requestCode();

    type('Verification code', '123456');
    await press('Verify and sign in');

    expect(auth.signInWithEmailOtp).toHaveBeenCalledWith('rose@example.com', '123456');
    expect(screen.getByRole('status').textContent).toBe('Signed in. Redirecting to your garden...');
  });

  it('shows the error of a wrong code', async () => {
    auth.signInWithEmailOtp.mockResolvedValue(fail('Invalid OTP'));
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);
    await requestCode();

    type('Verification code', '000000');
    await press('Verify and sign in');

    expect(onErrorChange).toHaveBeenLastCalledWith('Invalid OTP');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('can resend the code or go back to change the email', async () => {
    render(<EmailOtpSignInForm onErrorChange={onErrorChange} />);
    await requestCode();

    await press('Resend code');
    expect(auth.sendSignInOtp).toHaveBeenLastCalledWith('rose@example.com');
    expect(screen.getByRole('status').textContent).toBe('A new code has been requested.');

    await press('Use a different email');
    expect(screen.getByLabelText('Email address')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });
});
