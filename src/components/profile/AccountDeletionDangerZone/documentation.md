---
title: Account deletion in the client
repository: client
chapter: implementation
order: 560
files:
  - src/app/(main)/profile/delete-account/page.tsx
  - src/components/profile/AccountDeletionDangerZone/
  - src/services/account-deletion/
related:
  - server/src/services/account-deletion/documentation.md
  - client/src/components/header/documentation.md
---

# Account deletion in the client

## What was done

A signed-in user can delete their account from the **Delete account** item in the profile menu. The page at
`/profile/delete-account` shows a "Danger zone" card that explains what will be removed, asks the user to type
`DELETE`, and sends the request. After a successful deletion the browser opens the sign-in page.

## How it works

### The confirmation

1. The card says that the profile, the garden, the ownership and the sharing data will be removed for good, and that
   gifts are kept but unlinked.
2. It also says that deleting needs a sign-in from the last 5 minutes.
3. The **Delete account permanently** button stays disabled until the field holds exactly `DELETE`, in capitals. While
   the field holds anything else, it has a red border and is marked invalid for screen readers.

### Sending the request

`useAccountDeletion` handles the request:

1. It ignores a second click while a request is running.
2. It checks the body against the shared `DeleteAccountRequestSchema` and sends `DELETE /account` with
   `{ "confirmation": "DELETE" }` through `AccountDeletionService`. This is the only check of the body: it turns the
   typed text into the shared request type, so the repository receives a checked request and sends it as it is.
3. The answer must pass `DeleteAccountResponseSchema`, which means `{ "success": true }`.
4. On success, it replaces the current address with the sign-in page. This loads the app again, so nothing from the
   deleted account stays in memory.

### When it fails

Every failure is sent to the logger with its technical text. Then:

| Server answer | What the card shows                                                                        |
| ------------- | ------------------------------------------------------------------------------------------ |
| 403           | "Your sign-in is older than 5 minutes" and a **Sign in again** button instead of the form. |
| Anything else | A written message under the field, and the form stays available for a retry.               |

**Sign in again** signs the user out and opens the sign-in page. The user signs in and comes back to delete the
account within 5 minutes. If signing out fails, the card shows a written message and the button becomes available again.

If the user leaves the page while a request is running, the hook does not update the card any more.

## Why it was done this way

- **Typing `DELETE`.** Deletion cannot be undone. Typing a word takes a deliberate action, unlike a click that could
  happen by mistake. The server asks for the same word, so the check does not depend on the client.
- **Explaining the 5-minute rule up front.** The server refuses an older sign-in with 403. Saying so before the user
  starts, and offering the way out when it happens, turns a refusal into a clear next step.
- **Signing out instead of a sign-in dialog.** The app's sign-in pages already handle every sign-in method. Signing out
  and going there reuses them.
- **A full page load after deletion.** The profile and ownership stores belong to the deleted account. Loading
  the app again clears both at once.

## Connections

- The server's account deletion chapter describes what is removed, the 5-minute rule and the 403 answer.
- The shared account schema defines the request and the answer.
- The main menu chapter describes the profile menu that links to this page.
- The sign-out comes from the client's sign-in module.

## Limits

- After **Sign in again**, the user has to open the delete page again by themselves.
- The page cannot show what exactly will be removed, such as the number of sharing grants. It describes the removal in
  general terms.
