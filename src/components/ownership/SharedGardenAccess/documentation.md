---
title: Shared garden page in the client
repository: client
chapter: implementation
order: 550
files:
  - src/app/(shared-view)/layout.tsx
  - src/app/(shared-view)/view/[grantId]/page.tsx
  - src/components/ownership/SharedGardenAccess/
  - src/features/ownership/constants/garden-view-route.constants.ts
related:
  - server/src/services/crud/garden-sharing/documentation.md
  - client/src/components/approvals/documentation.md
  - client/src/features/ownership/documentation.md
---

# Shared garden page in the client

## What was done

A user who was given access to another person's garden can open it at `/view/<grantId>`. The page shows the garden as
the same ownership certificate the owner sees on their home page, with the owner's picture, name and profile code, and
it takes on the owner's accent colour while it is open.

## How it works

### Opening the page

1. **View garden** on the approvals page links to `/view/<grantId>`, built by `gardenViewRoutePaths.viewByGrantId`,
   which encodes the grant ID.
2. The page sits in its own `(shared-view)` route group, outside the signed-in layout, so it has no main menu and runs
   no ownership check. Its layout wraps it in `AuthOnly strict`, which sends a signed-out visitor to the sign-in page.
3. On the server, `generateMetadata` asks for the owner's name. The tab title becomes "<name>'s garden", or "Shared
   garden" when the name is unknown, and search engines are told not to index the page.

### Loading the garden

`useSharedGarden` sends `GET /garden/<grantId>` and keeps one of four states:

| State     | When                                                        | What the page shows                               |
| --------- | ----------------------------------------------------------- | ------------------------------------------------- |
| `loading` | The request is running.                                     | A spinner and "Checking garden access...".        |
| `denied`  | The server answered 400 or 404.                             | "You do not have access to this garden" and Home. |
| `error`   | Any other failure, or an answer without data.               | "Garden unavailable" and a **Try again** button.  |
| `success` | The server returned the garden, its settings and the owner. | The certificate.                                  |

1. Each state carries the grant ID and a request number. **Try again** raises the number, which starts a new request.
   A state that belongs to an older number or another grant ID is shown as `loading`, so the page never shows a stale
   answer.
2. When the page closes or the grant ID changes before the answer arrives, the answer is ignored.
3. Failures other than `denied` are sent to the logger.

### The certificate

The successful state reuses the two parts of the owner's own certificate:

- `AssignedGardenCertificateHeader` gets the owner's profile from the answer instead of the signed-in user's.
- `AssignedGardenVisualisationPanel` draws the garden, with a full-screen view on click. The page passes neutral
  texts for the full-screen dialog's title and loading message, "Garden, expanded" and "Preparing the garden...",
  because the panel's own texts speak to the owner.

### The owner's colour

While the garden is shown, the page sets the owner's accent colour through `ThemeService`. When the page closes, it
puts back the viewer's own colour, or the default colour when the viewer's profile is not loaded. A failure to set
either colour is logged and does not stop the page.

## Why it was done this way

- **A grant ID in the address.** The grant is what gives access, so the address names it rather than the owner. The
  server checks on every request that the grant belongs to the viewer and that both accounts are active.
- **"No access" for 400 and 404.** The server answers 404 for a grant that does not exist, belongs to someone else, was
  revoked or whose owner was deleted. The page shows one message for all of them, so a viewer cannot tell which case it
  was.
- **A separate route group.** The page shows someone else's garden, so the signed-in layout's ownership check and menu,
  which are about the viewer, are not needed.
- **The same certificate.** The viewer sees the garden exactly as its owner presents it, which also keeps one design
  for both pages.
- **The owner's colour.** The page feels like the owner's space, and the viewer's colour comes back when they leave.

## Connections

- The server's garden sharing chapter describes grants and the `GET /garden/<grantId>` route.
- The approvals page lists the gardens the user can see and links to this page.
- The owned garden chapter describes the certificate header and the visualisation panel.
- The profile store provides the viewer's accent colour to restore.

## Limits

- The page loads the garden once. If the owner revokes access while it is open, the garden stays visible until the next
  load.
- The owner's name for the tab title and the garden are fetched separately, so the server is asked twice per visit.
