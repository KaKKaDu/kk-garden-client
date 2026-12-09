import type { StaticTexts } from '@/types/static-texts.types';

export const metadataTexts = {
  siteName: '2k-garden',
  title: (pageTitle: string): string => `${pageTitle} · 2k-garden`,
  description: 'Your own unique digital garden. Room for things that truly matter.',
  imageAlt: '2k-garden pixel sprout',
  pages: {
    home: {
      title: 'My garden',
      namedTitle: (name: string): string => `${name}'s garden`,
      description: 'Your one-of-a-kind digital garden and its ownership certificate.',
    },
    signIn: {
      title: 'Sign in',
      description: 'Sign in or register to claim your own unique digital garden.',
    },
    about: {
      title: 'About',
      description:
        'What 2k-garden is: unique generated pixel gardens that you own, verify, share and gift.',
    },
    approvals: {
      title: 'Garden access',
      namedTitle: (name: string): string => `${name}'s garden access`,
      description: 'Find gardens by code, request access and manage who can view your garden.',
    },
    assign: {
      title: 'Choose a garden',
      namedTitle: (name: string): string => `Choose a garden, ${name}`,
      description: 'Browse generated gardens and assign the one you like to your account.',
    },
    payment: {
      title: 'Payment',
      namedTitle: (name: string): string => `Payment for ${name}`,
      description: 'Complete the one-time payment before claiming your garden.',
    },
    present: {
      title: 'Send a gift',
      namedTitle: (name: string): string => `Send a gift from ${name}`,
      description: 'Gift a unique digital garden to someone by email.',
    },
    hallOfGlory: {
      title: 'Hall of Glory',
      namedTitle: (name: string): string => `${name}'s Hall of Glory`,
      description: 'Every garden you have gifted, in one place.',
    },
    profile: {
      title: 'Profile',
      namedTitle: (name: string): string => `${name}'s profile`,
      description: 'Edit your display name, bio, avatar and accent colour.',
    },
    deleteAccount: {
      title: 'Delete account',
      namedTitle: (name: string): string => `Delete ${name}'s account`,
      description: 'Permanently delete your account and its assigned garden.',
    },
    verification: {
      title: 'Garden integrity',
      namedTitle: (name: string): string => `${name}'s garden integrity`,
      description: 'Check the integrity score of your garden.',
    },
    privacy: {
      title: 'Privacy policy',
      description: 'Which personal data 2k-garden processes, why, for how long, and your rights.',
    },
    terms: {
      title: 'Terms of service',
      description: 'The rules for using 2k-garden, its simulated payments, gifts and sharing.',
    },
  },
  sharedGarden: {
    title: 'Shared garden',
    namedTitle: (name: string): string => `${name}'s garden`,
    description: 'A garden shared with you on 2k-garden.',
    namedDescription: (name: string): string => `Take a look at ${name}'s unique digital garden.`,
  },
} as const satisfies StaticTexts;
