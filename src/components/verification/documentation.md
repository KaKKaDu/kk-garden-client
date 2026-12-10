---
title: Garden verification page in the client
repository: client
chapter: implementation
order: 530
files:
  - src/app/(main)/verification/page.tsx
  - src/components/verification/
  - src/features/ownership/constants/ownership-verification.constants.ts
  - src/hooks/use-profile-reveal/
related:
  - shared/src/schemas/routes/verify/documentation.md
  - server/src/services/crypto/documentation.md
  - client/src/features/ownership/documentation.md
---

# Garden verification page in the client

## What was done

The verification page lets a user check that their garden has not been tampered with. The server runs seven checks,
from "does the account exist" to "do the cryptographic proofs match the stored data", and the page shows the result as
an integrity certificate with a score, a pass or warning notice and the detail of each check.

## How it works

### Running the check

1. When the session is known, `useOwnershipVerification` runs the check once on its own. **Check again** runs it again.
2. The check is the same `POST /verify` request that the ownership check uses, sent through `OwnershipCheckService`.
3. While the session loads, the button is disabled and a spinner says the account is loading. If there is no signed-in
   user, the page says so and asks for a refresh.

### Turning the answer into a view

`useVerificationView` prepares everything the components need from the answer:

- whether the user has a garden at all;
- the score in percent and the width of the progress bar;
- **warning** when the score is below 100;
- the button text: **Check**, **Checking...** or **Check again**;
- the seven checks in a fixed order, from `ownershipVerificationPointKeys`, each with its label.

### The parts of the page

| Component               | What it shows                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `VerificationHeader`    | The certificate: the user's picture, a statement that follows the check, the name and the profile code.                                        |
| `VerificationScore`     | The score, a progress bar and a pass notice, or a warning that asks to contact the administrators.                                             |
| `VerificationCheckList` | The seven checks.                                                                                                                              |
| `VerificationCheckItem` | One check as a foldable row: an icon and **Passed**, **Failed** or **Blocked**, and when opened a description and the server's detail, if any. |
| `VerificationActions`   | The button, the account status and any request error.                                                                                          |

The certificate has four states, chosen by `useVerificationView` as `headerState`:

- **checking:** no result yet. The card has a dashed outline, the statement reads "Checking the integrity for" and
  the seal is a faded, pulsing outline. The card is marked `aria-busy`. Running the check again returns to this state.
- **proven:** a 100% result. The card takes the accent colour, the statement reads "The integrity proven for" and the
  seal is stamped in with a short zoom and fade.
- **warning:** a result below 100%. The card turns red, reads "The integrity is not fully proven for" and has no seal.
- **unverified:** the request failed. The card stays outlined, reads "The integrity could not be checked for" and has
  no seal; the error is shown under the button.

Animations are turned off for users who prefer reduced motion. If the user has written a bio, clicking the
picture reveals it. The reveal state comes from `useProfileReveal`, the same hook the garden certificate header
uses; this header reveals only when a bio exists.

On narrow screens (below 640 pixels) the picture sits above the statement and the name, as in the garden certificate
header, so it does not take width from the text; on wider screens it sits on the left.

A user without a garden sees a note that no ownership record was found and that some checks may be blocked.

### The seven checks

The checks build on each other. A check that cannot run because an earlier one failed is **blocked**.

1. **Account record:** the account still exists.
2. **Garden ownership:** an ownership record links the account to a garden.
3. **Garden signature:** the ownership points to a stored garden signature.
4. **Garden visualisation:** the signature points to a stored garden.
5. **Ownership proof:** the cryptographic proof on the ownership record is valid.
6. **Signature proof:** the cryptographic proof on the signature is valid.
7. **Garden data integrity:** the garden's data matches its stored identity.

## Why it was done this way

- **The server checks, the client explains.** Only the server can read the stored proofs and keys. The client shows
  each result with a plain description, so a user can see what passed without knowing cryptography.
- **A fixed order of checks.** The order follows the chain from account to garden data, so a blocked check always
  appears after the failure that blocked it.
- **Running on open.** A user who opens the page wants the answer. Running the check at once saves a click, and the
  button stays for a fresh check.
- **A view hook.** `useVerificationView` keeps all decisions in one place and leaves the components with display only.

## Connections

- The shared verify schema defines the answer: the score and the seven points with their status and detail.
- The server's cryptography chapter describes the proofs that checks 5 to 7 verify.
- The ownership check in the signed-in layout sends the same request and stores only whether the user has a garden.
- The profile store provides the name, picture, bio and code in the certificate.

## Limits

- The page checks only the signed-in user's own garden.
- The check runs again on every visit and every click.
