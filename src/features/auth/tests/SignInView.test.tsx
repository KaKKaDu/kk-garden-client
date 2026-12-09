/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

const stub = (name: string) => {
  const Stub = () => <div data-testid={name} />;
  Stub.displayName = name;
  return Stub;
};
jest.unstable_mockModule('@/components/sign-in/EmailOtpSignInForm/EmailOtpSignInForm', () => ({
  EmailOtpSignInForm: stub('email-form'),
}));
jest.unstable_mockModule('@/components/sign-in/PasskeySignInButton/PasskeySignInButton', () => ({
  PasskeySignInButton: stub('passkey-button'),
}));
jest.unstable_mockModule('@/components/sign-in/SocialSignInButtons/SocialSignInButtons', () => ({
  SocialSignInButtons: stub('social-buttons'),
}));
jest.unstable_mockModule('@/components/brand-mark/BrandMark/BrandMark', () => ({
  BrandMark: ({ size }: { size: string }) => <span data-testid={`brand-${size}`} />,
}));

const { SignInView } = await import('@/components/sign-in/SignInView/SignInView');

describe('SignInView', () => {
  it('opens on the log in tab with every sign-in method', () => {
    render(<SignInView />);

    expect(screen.getByRole('tab', { name: 'Log in' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeTruthy();
    expect(screen.getByTestId('email-form')).toBeTruthy();
    expect(screen.getByTestId('passkey-button')).toBeTruthy();
    expect(screen.getByTestId('social-buttons')).toBeTruthy();
  });

  it('offers only Google and GitHub on the register tab', async () => {
    render(<SignInView />);

    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Register' }));
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Create your account' })).toBeTruthy();
    expect(screen.getByTestId('social-buttons')).toBeTruthy();
    expect(screen.queryByTestId('email-form')).toBeNull();
    expect(screen.queryByTestId('passkey-button')).toBeNull();
  });

  it('labels the tab list', () => {
    render(<SignInView />);

    expect(screen.getByRole('tablist', { name: 'Choose sign-in or registration' })).toBeTruthy();
  });

  it('shows the brand large on the side and medium on mobile', () => {
    render(<SignInView />);

    expect(screen.getByTestId('brand-large')).toBeTruthy();
    expect(screen.getByTestId('brand-medium')).toBeTruthy();
  });

  it('shows the disclaimer under the tabs', () => {
    render(<SignInView />);

    expect(screen.getByText(/agree to the terms of service/)).toBeTruthy();
  });

  it('links to the about page, the privacy policy and the terms of service', () => {
    render(<SignInView />);

    expect(screen.getByRole('link', { name: 'About 2k-garden' }).getAttribute('href')).toBe(
      '/about',
    );
    expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe(
      '/privacy',
    );
    expect(screen.getByRole('link', { name: 'Terms of service' }).getAttribute('href')).toBe(
      '/terms',
    );
  });
});
