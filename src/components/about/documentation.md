---
title: About page
repository: client
chapter: implementation
order: 580
files:
  - src/app/(about)/
  - src/components/about/
  - src/features/about/
related:
  - client/src/components/legal/documentation.md
  - client/src/services/metadata/documentation.md
  - client/src/features/auth/documentation.md
---

# About page

## What was done

The client has a public page, `/about`, that a visitor can read without signing in. It names the application,
says in one sentence what it is for, describes its four main features, explains which data Google or GitHub sign-in
shares and why, and says that 2k-garden is a non-commercial diploma project with simulated payments. It links to the
sign-in page, the privacy policy and the terms of service, and it is in the sitemap.

## How it works

1. The page lives in the `(about)` route group. Like the `(legal)` group, it has no layout of its own, so neither
   `AuthOnly` nor `NoAuthOnly` wraps it: signed-in and signed-out visitors, and crawlers, see the same page.
2. The page only asks `MetadataService` for its title and description and renders `AboutView`. It reads no cookies and
   calls no API, so Next.js renders it once at build time and serves it as static HTML.
3. `AboutView` draws one card: `BrandHomeLink`, the same small brand mark and name that open the legal pages, which
   leads to the home page, then the summary under the only first-level heading, a grid of feature tiles, two short notes, a button-styled link to the sign-in page and `LegalLinks` in the
   footer.
4. The features are kept in `texts.ts` as an object of title and description pairs. The view turns the object into an
   array once, when the module loads, and draws one tile per entry. Every tile uses the accent colour: a tinted
   background and border, a large accent title and the offset shadow used across the client. On hover a tile grows
   slightly and its shadow moves out, unless the visitor asked for reduced motion. The summary above the tiles sits in
   its own lightly tinted box with the same shadow, under a short accent title, in the same muted colour as the notes
   below the tiles.
5. The address sits in `about-route.constants.ts`. `LegalLinks` and the metadata paths reuse it, so the sign-in page and
   both legal pages link to the about page without repeating the address.

## Why it was done this way

- **Required by Google.** Before Google publishes an OAuth consent screen, it checks the application's home page. The
  page must be reachable without signing in, name the application exactly as the consent screen does, describe what the
  application does, explain why it asks for Google user data and link to the privacy policy. The real home page, `/`,
  shows the signed-in user's garden and sends everyone else to sign in, so it can not pass that check. A separate page
  can, and Google accepts a home page address with a path.
- **Home page left unchanged.** Showing the about page at `/` for signed-out visitors would change how the auth guard
  works for the main part of the application. A separate address gives the same result with no change to existing
  behaviour.
- **Static page.** The content is the same for everyone. Rendering it once is the fastest option and lets Google's
  check and crawlers read it without running scripts.
- **Meaning over mechanics.** The feature texts speak about what owning a garden means: something one of a kind, proven
  to be yours, opened only to the people you choose and worth giving. The thesis treats the garden as a symbolic
  possession, so the page that introduces it does the same, while the notes below stay plain and factual.
- **Few words.** The page follows the design direction of the rest of the client: the name shown once in the brand
  link, one heading over the summary, short feature tiles and no secondary titles.
- **The same way back as the legal pages.** The brand link goes to `/`. A signed-in visitor lands on the home page; a
  signed-out one is sent on to the sign-in page by the `AuthOnly` guard of the main pages.

## Connections

- Titles, descriptions and the sitemap come from the metadata chapter.
- `LegalLinks` and the legal pages are described in the privacy policy and terms of service chapter.
- The sign-in page that the button leads to is described in the sign-in chapter.

## Limits

- The feature texts are written by hand. When a feature changes, the texts must be updated too.
- The page is in English only.
