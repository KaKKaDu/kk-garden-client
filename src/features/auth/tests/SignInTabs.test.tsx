/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

type MethodProps = { onErrorChange: (message: string | null) => void };
const method = (name: string) => {
  const Method = ({ onErrorChange }: MethodProps) => (
    <button onClick={() => onErrorChange(`${name} failed`)} type="button">
      {name}
    </button>
  );
  Method.displayName = name;
  return Method;
};
jest.unstable_mockModule('@/components/sign-in/EmailOtpSignInForm/EmailOtpSignInForm', () => ({
  EmailOtpSignInForm: method('email'),
}));
jest.unstable_mockModule('@/components/sign-in/PasskeySignInButton/PasskeySignInButton', () => ({
  PasskeySignInButton: method('passkey'),
}));
jest.unstable_mockModule('@/components/sign-in/SocialSignInButtons/SocialSignInButtons', () => ({
  SocialSignInButtons: method('social'),
}));

const { SignInTabs } = await import('@/components/sign-in/SignInTabs/SignInTabs');

const press = async (name: string): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe('SignInTabs', () => {
  it('shows no error block at first', () => {
    render(<SignInTabs />);

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the error of any sign-in method in one block at the bottom of the tab', async () => {
    render(<SignInTabs />);

    await press('passkey');

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('passkey failed');
    expect(alert.parentElement?.lastElementChild).toBe(alert);
  });

  it('replaces the error when another method fails', async () => {
    render(<SignInTabs />);

    await press('email');
    await press('social');

    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByRole('alert').textContent).toBe('social failed');
  });

  it('clears the error when the tab changes', async () => {
    render(<SignInTabs />);

    await press('passkey');
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Register' }));
    });

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the register error at the bottom of the register tab', async () => {
    render(<SignInTabs />);

    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Register' }));
    });
    await press('social');

    expect(screen.getByRole('alert').textContent).toBe('social failed');
  });
});
