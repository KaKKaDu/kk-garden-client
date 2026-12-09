import type { StaticTexts } from '@/types/static-texts.types';

export const signInTabsTexts = {
  title: 'Sign in',
  instructions: 'Choose a sign-in method to continue.',
  modeTabsLabel: 'Choose sign-in or registration',
  loginTab: 'Log in',
  registerTab: 'Register',
  registerTitle: 'Create your account',
  registerInstructions:
    'Use Google or GitHub to create an account. Email registration is unavailable.',
  separator: 'Or',
} as const satisfies StaticTexts;
