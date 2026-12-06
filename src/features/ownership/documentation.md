---
title: Owned garden and access checks in the client
repository: client
chapter: implementation
order: 520
files:
  - src/app/(main)/layout.tsx
  - src/app/(main)/page.tsx
  - src/components/ownership/AssignedAccountBlock/
  - src/components/ownership/AssignedGardenCertificateHeader/
  - src/components/ownership/AssignedGardenView/
  - src/components/ownership/AssignedGardenVisualisationPanel/
  - src/components/ownership/NotAssignedAccountBlock/
  - src/components/ownership/OwnershipCheckError/
  - src/components/ownership/OwnershipCheckLoading/
  - src/components/ownership/OwnershipCheckProvider/
  - src/components/ownership/OwnershipStatusOnly/
  - src/components/ownership/ownership-account-block.styles.ts
  - src/features/ownership/constants/ownership-route.constants.ts
  - src/features/ownership/constants/ownership-status.constants.ts
  - src/features/ownership/store/
  - src/hooks/use-profile-reveal/
  - src/services/owned-garden/
  - src/services/ownership-check/
related:
  - server/src/services/crud/ownership/documentation.md
  - client/src/components/assignment/documentation.md
  - client/src/lib/canvas-layer/documentation.md
---

# Owned garden and access checks in the client

## What was done

Every signed-in page knows whether the user owns a garden. The home page uses this to show either the user's garden,
presented as an ownership certificate, or the next step towards getting one: payment or assignment. The assignment page
uses it to show the choice of gardens only to users who do not have one yet.

## How it works

### Checking ownership once

1. `OwnershipCheckProvider` wraps every page in the signed-in layout. When the session is known, it sends
   `POST /verify` through `OwnershipCheckService`, which checks the signed-in user's own garden.
2. The answer goes into `useOwnershipStore`, a zustand store:

| Status         | Meaning                                              |
| -------------- | ---------------------------------------------------- |
| `idle`         | Nobody is signed in, or the check has not started.   |
| `loading`      | The check is running.                                |
| `assigned`     | The server found an ownership record for the user.   |
| `not-assigned` | The user has no garden.                              |
| `error`        | The check failed. The store keeps a written message. |

3. The store also keeps the user ID the status belongs to. When the user signs out, the provider resets it.
   The full check answer is not kept, because only the status is used.
4. `retryCheck` raises the store's `checkRequest` number. The provider runs the check again whenever that number
   changes.
5. After a successful assignment, the assignment page sets `assigned` directly, without a new check.

### Showing content by status

`OwnershipStatusOnly` shows its children only when the store has the given status **and** the stored user ID matches
the signed-in user. The home page and the assignment page use it as follows:

| Page      | `loading`               | `error`               | `not-assigned`            | `assigned`             |
| --------- | ----------------------- | --------------------- | ------------------------- | ---------------------- |
| Home      | `OwnershipCheckLoading` | `OwnershipCheckError` | `NotAssignedAccountBlock` | `AssignedGardenView`   |
| `/assign` | Nothing                 | Nothing               | The garden choice         | `AssignedAccountBlock` |

`OwnershipCheckLoading` shows a spinner. `OwnershipCheckError` shows the stored message and a **Try again** button
that calls `retryCheck`.

`NotAssignedAccountBlock` loads the user's payment and links to the payment page, or to the assignment page once the
payment is paid. `AssignedAccountBlock` tells the user that they already have a garden and links home.

### The owned garden

1. `useOwnedGarden` sends `GET /garden`. The answer must hold exactly one garden.
2. `AssignedGardenView` shows it as a certificate card:
   - `AssignedGardenCertificateHeader` shows "This garden belongs to", the owner's picture inside a pixel-art frame,
     the name and the profile code. Hovering, focusing or clicking it enlarges the picture and reveals the bio. The
     hover, focus and pinned state comes from the shared `useProfileReveal` hook, which the verification header also
     uses.
   - `AssignedGardenVisualisationPanel` draws the garden at 640 pixels. A click opens a full-screen dialog with the
     garden drawn at 1200 pixels, behind a spinner for the first second while it draws.
3. If loading fails, the page shows the error and a **Try again** button.

The header and the panel are also used by the shared garden page, which passes another user's profile to the header.

## Why it was done this way

- **One check for the whole app.** Several pages depend on ownership. Checking once in the layout and
  sharing the answer through a store avoids a request per component.
- **Matching the user ID.** The store outlives a sign-out and a sign-in as another user. Comparing the stored ID with
  the current user means one user's status is never shown to another, even for a moment.
- **Gates instead of redirects.** The pages render both branches and let the gate choose, so the page never jumps to
  another address while the check is running.
- **A certificate.** The garden is a proof of ownership, so the page presents it with the owner's name and code, which
  others can use to look the owner up.

## Connections

- The server's ownership chapter describes the ownership records and the `/verify` and `/garden` routes.
- The assignment page sets the store after assignment.
- `GardenVisualisation` draws the garden.
- The profile store provides the signed-in user's name, picture, bio and code.

## Limits

- The assignment page still shows nothing while the check runs or after it fails.
- The gates decide what the user sees. The server still checks ownership on every request.
