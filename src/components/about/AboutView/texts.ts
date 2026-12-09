import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const aboutViewTexts = {
  brand: '2k-garden',
  introTitle: 'Room for what truly matters',
  summary:
    'Some things matter not for what they do, but for what they mean. 2k-garden is a web application that gives you a pixel-art garden of your own: grown once, never repeated, and quietly, provably yours.',
  features: {
    generation: {
      title: 'One of a kind',
      description:
        'No two gardens are alike. Each one is generated only once and never again, so the garden you choose is a place that exists for you alone.',
    },
    ownership: {
      title: 'Truly yours',
      description:
        'Your ownership is sealed with cryptographic signatures, not just written down. Whenever you like, the integrity check proves the garden is still yours and untouched, and gives you a signed certificate.',
    },
    sharing: {
      title: 'Yours to open',
      description:
        'A garden is personal, so you decide who comes in. Others can find it by its code and ask to visit, and they see it only after you say yes.',
    },
    gifts: {
      title: 'Meant to be given',
      description:
        'Give someone a garden of their own, the way you would give a keepsake that means something. Every garden you give is remembered in your Hall of Glory.',
    },
  },
  dataUse:
    'Signing in with Google or GitHub shares only your name, email address, profile picture and account identifier. They are used to create your account and sign you in, and nothing else is read from those accounts.',
  projectNote: `2k-garden is a non-commercial engineering diploma project by ${legalContact.operatorName}. Payments are simulated, so no real money is charged.`,
  signIn: 'Sign in to get your garden',
} as const satisfies StaticTexts;
