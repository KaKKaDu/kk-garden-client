---
title: Sign-in and sessions in the client
repository: client
chapter: implementation
order: 450
files:
  - src/app/(auth)/
  - src/components/auth/
  - src/components/sign-in/
  - src/features/auth/
  - src/services/auth/
related:
  - client/src/components/settings/documentation.md
  - server/src/lib/auth/documentation.md
  - client/src/services/api/documentation.md
---

# Sign-in and sessions in the client

## What was done

The client lets a user sign in in three ways: with a one-time code sent by email, with a passkey, or with a Google or
GitHub account. New accounts are created only through Google or GitHub. The client then keeps track of the session and
lets each page decide whether it is meant for signed-in users, for signed-out users, or for both.

## How it works

### The sign-in page

`SignInView` shows the brand and holds `SignInTabs`, which has two tabs. **Log in** shows the email form, the passkey button and the Google and GitHub buttons.
**Register** shows only the Google and GitHub buttons.
Under both tabs, a short disclaimer and `LegalLinks` point to the about page, the privacy policy and the terms of service.

1. **Email code.** The user enters an email address, and the server sends a six-digit code. The form checks both
   inputs with Zod before sending: a valid address, and exactly six digits. The user can ask for a new code or change
   the address. A correct code signs the user in.
2. **Passkey.** The browser asks for a passkey saved on the device and sends the signed answer to the server. A user
   adds passkeys after signing in, from the settings panel in the main menu.
3. **Google or GitHub.** The browser goes to the provider and comes back to the home page.

Errors of every method go to one red error block at the bottom of the open tab, `SignInErrorBlock`, with the `alert`
role. Each method reports its error to `SignInTabs` through `onErrorChange` and clears it when it starts again, so the
block always shows the latest failure only, and switching tabs clears it. Field checks, such as a wrong email format,
stay under their field, and confirmations of the email form, such as "code sent", stay in the form with the `status`
role.

### Talking to the server

1. `getBetterAuthClient` creates the Better Auth client once, on first use. It points to the server's `/api/auth`
   address and sends cookies with every request, because the client and the server run on different addresses. It
   loads the email code and passkey plugins.
2. `AuthRepository` wraps each sign-in call in `executeAuthOperation`. It refuses to run outside the browser and turns
   Better Auth's `{ data, error }` answer into the shared success or failure shape, keeping the HTTP status of an
   error. The repository also adds, lists, renames and removes passkeys; the answers of the last three are checked
   with Zod in `validateAuthResponse`, as described in the settings chapter.
3. `useAuth` is the one hook the rest of the client uses. It exposes the session and the user from Better Auth's
   `useSession`, whether the session is still loading, and the sign-in and sign-out actions.

### Page guards

- `AuthOnly` shows its content only to signed-in users. With `strict`, it sends signed-out users to the sign-in page.
  It wraps all signed-in pages and the shared garden page.
- `NoAuthOnly` does the opposite and wraps the sign-in page. With `strict`, it sends signed-in users to the home page.
- While the session is loading for the first time, both show the same full-screen spinner. Better Auth checks the
  session again whenever the browser tab gets focus, and for a signed-out visitor it reports that check as loading
  too. `useInitialSessionPending` makes the guards show the spinner only for the first check, so later checks never
  replace the page. Without it, a user who switched to their mail to copy the sign-in code came back to a fresh sign-in
  page with no code field.

## Why it was done this way

- **Several sign-in methods, no passwords.** Passwords are often reused and leaked. Email codes, passkeys and Google
  or GitHub accounts avoid storing a password at all.
- **Registration only through Google or GitHub.** These providers have already verified the email address, and they
  make it harder to create many throwaway accounts.
- **Better Auth on both sides.** The server uses Better Auth for sessions, so its client library matches the server's
  endpoints and cookie handling without custom code.
- **One hook.** Components call `useAuth` and never Better Auth directly, so a change of library or endpoint stays in
  the auth service.
- **The shared result shape.** Sign-in actions return success or failure instead of throwing, so each button can show
  a message without a `try` block.

## Connections

- The server side of sign-in, including the email codes, the passkeys and the session cookie, is described in the
  server's authentication chapter.
- The API address comes from `ApiService`.
- The main menu uses `useAuth().signOut` for signing out.

## Limits

- The page guards run in the browser. They decide what the user sees, but the protection of data is on the server,
  which checks the session on every request.
