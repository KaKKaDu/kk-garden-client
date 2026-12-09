import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const aboutViewTexts = {
  brand: '2k-garden',
  summary:
    '2k-garden is a web application where you claim one unique, generated pixel-art garden as your own, prove that it is yours and share it with the people you choose.',
  features: {
    generation: {
      title: 'One of a kind',
      description:
        'Every garden is generated once and never repeats. Browse the generated gardens and assign the one you like to your account.',
    },
    ownership: {
      title: 'Provably yours',
      description:
        'Ownership is recorded with cryptographic signatures. The integrity check verifies them and shows a signed certificate for your garden.',
    },
    sharing: {
      title: 'Shared on your terms',
      description:
        'Other users find your garden by its code and ask for access. They see it only after you approve.',
    },
    gifts: {
      title: 'Made to be gifted',
      description:
        'Send a garden to someone by email and keep every gift you have given in the Hall of Glory.',
    },
  },
  dataUse:
    'Signing in with Google or GitHub shares only your name, email address, profile picture and account identifier. They are used to create your account and sign you in, and nothing else is read from those accounts.',
  projectNote: `2k-garden is a non-commercial engineering diploma project by ${legalContact.operatorName}. Payments are simulated, so no real money is charged.`,
  signIn: 'Sign in to get your garden',
} as const satisfies StaticTexts;
