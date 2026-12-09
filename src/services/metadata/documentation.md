---
title: Page shell, layouts and page metadata
repository: client
chapter: implementation
order: 420
files:
  - src/app/layout.tsx
  - src/app/root-layout.styles.ts
  - src/app/globals.css
  - src/app/robots.ts
  - src/app/sitemap.ts
  - src/app/(main)/
  - src/components/metadata/RequestTimeMarker/
  - src/services/metadata/
  - src/styles/
related:
  - client/src/services/api/documentation.md
---

# Page shell, layouts and page metadata

## What was done

Every page of the client sits inside the same frame: the HTML document, the global styles, the accent colour, the
tooltips, and, for signed-in pages, the header and a slow animated background. This module builds that frame. It also
gives every page its title, description and preview image for search engines and link previews, and it publishes the
`robots.txt` and the sitemap.

## How it works

### Layouts

1. The root layout (`src/app/layout.tsx`) writes the `<html>` and `<body>` elements, loads `globals.css`, and wraps every
   page in the accent colour provider and the tooltip provider. Its metadata is the site-wide default.
2. The main layout (`src/app/(main)/layout.tsx`) wraps every signed-in page. It lets only signed-in users through, starts
   the ownership check, draws five soft background circles, and shows the header next to the page content.
3. The home page shows the garden choice for users without a garden, and their own garden for users who have one.

### Styles

`globals.css` loads Tailwind, the animation helpers and the shadcn theme, then the small style files in `src/styles/`:

| File                      | What it styles                                                       |
| ------------------------- | -------------------------------------------------------------------- |
| `component-input.css`     | Text fields: border, flat shadow, hover, error and disabled states   |
| `main-layout-ambient.css` | The five background circles that fade and float on a 12-second cycle |
| `main-menu-scroll.css`    | The thin scroll bar on the left side of the main menu                |
| `tooltip-trigger.css`     | Stops text selection and the long-press menu on tooltip triggers     |
| `typography.css`          | The base font                                                        |

Colours and corner sizes are CSS variables, so the accent colour can change the whole page at once. When the user asks
the system for less motion, the circles stop moving and stay faint.

### Metadata

1. Each page exports `generateMetadata`, which asks `MetadataService` for its texts. All texts live in
   `src/services/metadata/texts.ts`.
2. For pages that can show a name, such as "Ann's garden", the service reads the visitor's cookies on the Next.js
   server and asks the API for the visitor's profile. A shared garden page asks for the owner's name instead. Without
   cookies, or when the request fails, the page uses the title without a name, and the failure is logged.
3. Every page gets the same set of tags: title, description, canonical address, Open Graph and Twitter preview with the
   shared preview image.
4. `robots.ts` allows every crawler and points to the sitemap. The sitemap lists only the five public pages: the home
   page, the about page, the sign-in page, the privacy policy and the terms of service. Shared garden pages tell crawlers not to index them.
5. `RequestTimeMarker` waits for `connection()` inside a `Suspense` boundary. With `cacheComponents` turned on, Next.js
   would otherwise try to render the page once at build time. The marker tells it that the page depends on the request,
   which the personalised metadata needs. It sits in the `(main)` and `(shared-view)` layouts, next to `AuthOnly` and
   not inside it. `AuthOnly` renders nothing on the server, so a marker inside it is never seen while the page is built,
   and `next build` stops with "uncached or runtime data in `generateMetadata()`". The development server does not run
   this check, which is why the error showed up only in the first production build.
6. `next.config.ts` sets `experimental.instantInsights.validationLevel` to `'manual-warning'`. The dev server's
   instant navigation check then runs only for segments that export `instant`, and no segment does. That check lets
   `connection()` finish, so it does not see the marker and reported every named title as "uncached data in
   `generateMetadata()`". It only runs in development, so production pages are the same as before. The static shell
   check still runs and still accepts the marker.

## Why it was done this way

- **One frame for every page.** The providers and the background live in layouts, so a new page gets them without any
  extra code, and moving between pages does not redraw them.
- **Metadata on the server.** Search engines and link previews read the first HTML answer and do not run scripts.
  Building titles on the Next.js server puts them in that first answer.
- **Fallback instead of failure.** A title is not worth an error page. If the API cannot be reached, the page still
  opens with a plain title.
- **Texts in one file.** All page titles and descriptions sit in `texts.ts`, so they can be read and corrected in one
  place, like the texts of every component.
- **Few pages in the sitemap.** Every other page needs a signed-in user, so listing it would only point crawlers to the
  sign-in redirect.

## Connections

- Server addresses come from `ApiService`, and the site address from `EnvService`, both described in the client
  configuration chapter.
- The profile and shared garden answers come from the server's profile and garden sharing routes.
- The sign-in guard, the ownership check, the header and the accent colour provider have their own chapters.

## Limits

- Pages that show a name make one extra request to the API on every page load.
- The Next.js server can only pass on the session cookie if the browser sends it to the client's own address. In
  production this works when the client and the API share one domain, such as `example.com` and `api.example.com`, and
  the API sets `AUTH_COOKIE_DOMAIN`. Otherwise every title is shown without a name.
- `typography.css` sets the same font as the Tailwind theme. It is kept because removing it could change the order in
  which the browser applies the two rules.
