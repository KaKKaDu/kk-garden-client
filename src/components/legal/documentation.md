---
title: Privacy policy and terms of service
repository: client
chapter: implementation
order: 570
files:
  - src/app/(legal)/
  - src/components/legal/
  - src/features/legal/
related:
  - client/src/services/metadata/documentation.md
  - client/src/features/auth/documentation.md
  - client/src/components/about/documentation.md
  - server/src/services/account-deletion/documentation.md
---

# Privacy policy and terms of service

## What was done

The client has two public pages, `/privacy` and `/terms`. The privacy policy says which personal data the application
processes, why, for how long, which providers handle it and which rights the user has under the GDPR. The terms of
service set the rules for using the application. Both are linked under the sign-in form and from each other, and both
are in the sitemap.

## How it works

1. The pages live in the `(legal)` route group. It has no layout of its own, so neither `AuthOnly` nor `NoAuthOnly`
   wraps them: signed-in and signed-out visitors, and crawlers, see the same page.
2. Each page only asks `MetadataService` for its title and description and renders its view. The pages read no cookies
   and call no API, so Next.js renders them once at build time and serves them as static HTML.
3. `PrivacyPolicyView` and `TermsOfServiceView` pass their texts to `LegalDocument`. The texts keep each section as an
   object with a heading, paragraphs and an optional list of items. The view turns the sections object into an array
   once, when the module loads.
4. `LegalDocument` draws one card: `BrandHomeLink`, the brand linking back to the home page, the title, the last-updated date, the
   introduction, every section, the contact email as a `mailto:` link and the links to both pages.
5. `LegalLinks` is a small labelled `nav` with three links: the about page, the privacy policy and the terms of service.
   The sign-in page shows it under the disclaimer, which says that continuing means accepting the terms and having read
   the policy. The about page and both legal pages show it in their footers.
6. The operator's name, contact email, country and the last-updated date sit in `legal-contact.constants.ts`, because
   both texts and the contact link use them. GDPR Article 13 asks for the controller's contact details, so the email is
   named in the privacy policy's controller section and linked at the bottom of both pages. The two addresses sit in `legal-route.constants.ts` and are reused by the
   metadata paths.

## Why it was done this way

- **Required by sign-in providers.** Google publishes an OAuth consent screen only with links to a privacy policy and
  terms of service on the application's own domain. The GDPR also asks every controller to tell users what happens with
  their data (Articles 13 and 14).
- **Written from the code.** Every statement matches what the server really stores: the 24-hour session with its IP
  address, the hashed 5-minute email codes, the per-IP sign-in limits, the profile and avatar, the simulated payments,
  the gift recipient email shown with the sender, the sharing grants and the tombstone kept after account deletion.
- **No consent banner.** The only cookies are the ones needed to sign in, which the ePrivacy rules allow without consent.
  The page says so, and the client has no analytics.
- **Static pages.** The content is the same for everyone. Rendering it once is the fastest option and lets the consent
  screen check and crawlers read it without running scripts.
- **Texts as data.** All wording sits in `texts.ts`, like every other component's copy. Changing the policy means
  editing one file and the date, with no change to the components.

## Connections

- Titles, descriptions and the sitemap come from the metadata chapter.
- The sign-in page and its disclaimer are described in the sign-in chapter.
- What account deletion removes and keeps is described in the server's account deletion chapter.

## Limits

- The texts are written for a non-commercial thesis project. They are not reviewed by a lawyer and would need one before
  any commercial use.
- The provider list must be kept in step with the deployment. Changing a host or an email provider means updating the
  privacy policy and its date by hand.
- The pages are in English only.
