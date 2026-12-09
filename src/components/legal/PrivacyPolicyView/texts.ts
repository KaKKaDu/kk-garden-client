import { legalContact } from '@/features/legal/constants/legal-contact.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const privacyPolicyViewTexts = {
  title: 'Privacy policy',
  intro: `2k-garden is a non-commercial application built by ${legalContact.operatorName} as an engineering diploma (thesis) project. This policy explains which personal data the application processes, why, for how long, and which rights you have under the EU General Data Protection Regulation (GDPR).`,
  sections: {
    controller: {
      heading: 'Who is responsible for your data',
      paragraphs: [
        `The data controller is ${legalContact.operatorName}, a private individual based in ${legalContact.country}. You can reach the controller at ${legalContact.email} for any question or request about your data.`,
      ],
    },
    collected: {
      heading: 'What data we process',
      paragraphs: ['The application only processes the data it needs to work:'],
      items: [
        'Account data: your email address and, when you sign in with Google or GitHub, the name, profile picture link and account identifier that the provider shares, together with the sign-in tokens it issues.',
        'Passkeys: the public key and technical details of a passkey you register. Your fingerprint, face or device PIN never leave your device.',
        'One-time sign-in codes: stored only in hashed form and valid for 5 minutes.',
        'Sessions and security: a session record with your IP address and browser identification, and short-lived records of request counts per IP address used to limit repeated sign-in attempts.',
        'Profile: your display name, bio, accent colour, profile picture and the profile code others can use to find you.',
        'Garden: the gardens generated for you, the garden you choose, and the ownership record and cryptographic signatures that prove it is yours.',
        'Payments and gifts: payments are simulated and no card or bank data is ever collected. A payment record keeps the recipient email address, the paying account, its state and its dates.',
        'Garden sharing: the access requests and grants between you and other users, with their dates.',
      ],
    },
    purposes: {
      heading: 'Why we process it',
      paragraphs: [
        'Account, profile, garden, payment and sharing data are processed to provide the service you signed up for (GDPR Article 6(1)(b)).',
        'Session records, IP addresses and request counts are processed to keep accounts secure and prevent abuse, which is a legitimate interest (Article 6(1)(f)).',
        'When you send a gift, the recipient email address is processed to deliver the gift invitation and to let the recipient claim the garden, which is a legitimate interest of the sender and of the service (Article 6(1)(f)). The invitation tells the recipient your email address as the sender.',
        'The data is not used for advertising, profiling or sale, and no automated decisions with legal effects are made.',
      ],
    },
    visibility: {
      heading: 'Who can see your data',
      paragraphs: [
        'Anyone who has your profile code sees your display name, bio, profile picture and accent colour. Users you grant access to also see your garden and its ownership certificate. You can revoke access at any time.',
      ],
    },
    processors: {
      heading: 'Service providers',
      paragraphs: [
        'The application relies on the following providers, which process data on its behalf:',
      ],
      items: [
        'Hetzner Online GmbH: hosting of the application servers in Helsinki, Finland (EU).',
        'MongoDB, Inc. (MongoDB Atlas): database hosting in an EU region.',
        'Cloudflare, Inc. (R2): storage of profile pictures.',
        'Resend, Inc.: delivery of sign-in codes and gift invitations by email.',
        'Google and GitHub: sign-in, only if you choose to use them. They act under their own privacy policies.',
      ],
    },
    transfers: {
      heading: 'Transfers outside the EU',
      paragraphs: [
        'Some providers are based in the United States. Where data leaves the European Economic Area, the transfer relies on the EU-US Data Privacy Framework or on the European Commission standard contractual clauses offered by the provider.',
      ],
    },
    cookies: {
      heading: 'Cookies',
      paragraphs: [
        'The application uses only cookies that are strictly necessary for signing in: a session cookie that keeps you signed in for up to 24 hours, and short-lived cookies used during Google, GitHub or passkey sign-in. There are no analytics, advertising or tracking cookies, so no consent banner is shown.',
      ],
    },
    retention: {
      heading: 'How long we keep it',
      paragraphs: [],
      items: [
        'Account, profile, garden and sharing data: until you delete your account.',
        'Sessions: up to 24 hours. Sign-in codes: up to 5 minutes. Request counts for sign-in limits: about one minute.',
        'Profile pictures: removed by a cleanup job once no profile uses them.',
        'After account deletion, a record with only the internal account identifier and the deletion time is kept to stop the deleted account from being used again.',
        'Gift payment records are kept after deletion so the other person keeps their gift history; your account identifier is removed from them.',
      ],
    },
    rights: {
      heading: 'Your rights',
      paragraphs: [
        'You have the right to access your data, to correct it, to have it erased, to restrict or object to its processing, and to receive it in a portable format. You can edit your profile in the application and delete your account yourself from the profile menu, under Delete account. For any other request, write to the controller at the email address given above.',
        'You also have the right to lodge a complaint with a supervisory authority. In Poland this is the President of the Personal Data Protection Office (Prezes Urzędu Ochrony Danych Osobowych), ul. Stawki 2, 00-193 Warsaw, uodo.gov.pl.',
      ],
    },
    children: {
      heading: 'Children',
      paragraphs: ['The application is not intended for children under 16.'],
    },
    changes: {
      heading: 'Changes to this policy',
      paragraphs: [
        'If this policy changes, the new version is published on this page with a new date.',
      ],
    },
  },
} as const satisfies StaticTexts;
