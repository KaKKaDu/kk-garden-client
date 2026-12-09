import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const termsOfServiceViewTexts = {
  title: 'Terms of service',
  intro: `These terms apply to your use of 2k-garden, a non-commercial application built and operated by ${legalContact.operatorName} as an engineering diploma (thesis) project. By creating an account or using the application you accept them.`,
  sections: {
    service: {
      heading: 'The service',
      paragraphs: [
        '2k-garden generates unique pixel-art gardens. Each account can choose one garden, which is then recorded as owned by that account and protected by cryptographic signatures. You can personalise a profile, share your garden with other users and send gardens to others as gifts.',
        'The application is an academic demonstration. It may change, be interrupted or be shut down at any time, and stored data may be lost.',
      ],
    },
    accounts: {
      heading: 'Your account',
      paragraphs: [
        'You must be at least 16 years old to use the application. New accounts are created with Google or GitHub; later you can also sign in with an email code or a passkey.',
        'You are responsible for keeping your sign-in methods secure and for what happens in your account. You can delete your account at any time from the profile menu.',
      ],
    },
    ownership: {
      heading: 'Gardens and payments',
      paragraphs: [
        'Payments in the application are simulated. No real money is charged and no payment details are collected.',
        'Garden ownership is a record inside the application. It is not property, a token, a financial instrument or anything with monetary value, and it cannot be transferred outside the application.',
      ],
    },
    gifts: {
      heading: 'Gifts',
      paragraphs: [
        'Send gifts only to people you know and who would expect an email from you. By sending a gift you confirm that you may share the recipient email address with the application. The recipient will see your email address as the sender.',
      ],
    },
    acceptableUse: {
      heading: 'Acceptable use',
      paragraphs: ['When using the application you must not:'],
      items: [
        'post offensive, illegal or misleading content in your profile, or impersonate someone else;',
        'try to access accounts or gardens that are not yours or not shared with you;',
        'attack, overload or scrape the application, or get around its limits and security checks;',
        'use the application to send unwanted emails.',
      ],
    },
    content: {
      heading: 'Your content',
      paragraphs: [
        'You keep the rights to the display name, bio and picture you upload. You allow the application to store and show them to the users who can see your profile, only to run the service. Content that breaks these terms may be removed.',
      ],
    },
    termination: {
      heading: 'Suspension and deletion',
      paragraphs: [
        'An account that breaks these terms may be suspended or deleted. You can stop using the application and delete your account whenever you want.',
      ],
    },
    liability: {
      heading: 'Liability',
      paragraphs: [
        'The application is provided free of charge and as it is, without any warranty. To the extent the law allows, the operator is not liable for lost data or for the application being unavailable. Nothing in these terms limits rights that cannot be limited under the applicable law.',
      ],
    },
    law: {
      heading: 'Applicable law',
      paragraphs: [
        `These terms are governed by the law of ${legalContact.country}. If you are a consumer, you also keep the protection of the mandatory laws of the country where you live.`,
      ],
    },
    privacy: {
      heading: 'Privacy',
      paragraphs: ['How your data is processed is described in the privacy policy.'],
    },
    changes: {
      heading: 'Changes to these terms',
      paragraphs: [
        'If these terms change, the new version is published on this page with a new date. Continuing to use the application after that means you accept the new version.',
      ],
    },
  },
} as const satisfies StaticTexts;
