---
title: Settings and passkey management
repository: client
chapter: implementation
order: 465
files:
  - src/components/settings/
  - src/components/header/SettingsMenuButton/
  - src/features/auth/schemas/passkey.schemas.ts
  - src/features/auth/utils/passkey-display.utils.ts
  - public/settings.svg
related:
  - client/src/components/header/documentation.md
  - client/src/features/auth/documentation.md
  - client/src/components/legal/documentation.md
  - server/src/lib/auth/documentation.md
---

# Settings and passkey management

## What was done

The main menu has a settings button with a pixel-art gear icon. It opens a small panel titled **Settings** with two
parts. The first part, the privacy and security section, lists the user's passkeys and lets the user add a new one, rename one or remove one. The
second part links to the privacy policy, the terms of service and the about page.

Before this, the sign-in page offered "Continue with passkey", but nothing in the client could create a passkey, so the
button could only answer that the account had none.

## How it works

### Opening the panel

1. `SettingsMenuButton` sits last in the menu column. It uses the same round button, tooltip and slide-in classes as
   the other menu buttons, and it is hidden from the keyboard and screen readers while the mobile menu is folded.
2. Pressing it opens a popover labelled "Settings". It is 20rem (320 pixels) wide, but never wider than the screen minus
   2rem, so it still fits a 375-pixel phone with a margin. It uses the main menu's panel standard, described in the main
   menu chapter, so its title, paddings, rows, hover effects and dividers match the profile menu. The passkey section has
   no visible heading, because its list and the "Add passkey" row explain it; screen readers still hear it as the
   "Privacy and security" region. When there is no room to the right of the menu, the popover library moves it
   below or above the button instead. The popover content is only mounted while it is open, so the
   passkey list is fetched again every time the panel opens and always shows the server's current state.
3. When the panel is opened with a mouse or a finger, focus moves to the panel itself. Opened with the keyboard, focus
   moves to the first control inside it, as the popover library does by default.

### Passkeys

1. `usePasskeys`, next to `PasskeySettings`, loads the list through `AuthService.listPasskeys` when the panel opens.
2. **Add passkey** is a quiet row at the end of the list, in muted text with a plus icon, styled like the other panel
   rows instead of a raised button, because adding a passkey is an occasional action. It calls Better Auth's `passkey.addPasskey()`. The server sends registration options, the browser shows
   its own passkey dialog (Touch ID, Windows Hello, a phone or a security key), and the signed answer is sent back to
   be verified and stored. While the browser dialog is open the button reads "Waiting for your device...". The browser's
   own error texts are long and technical, so the error code is mapped to a short message: "Passkey creation was
   cancelled." for a cancelled or timed-out dialog, "This passkey is already added." for a device that already has one,
   and "Could not add a passkey." otherwise.
3. A new passkey has no name. The list then shows "Passkey" and the day it was added in the `dd.mm.yyyy` form, so several passkeys can still
   be told apart. `getPasskeyDisplayName` and `formatPasskeyCreatedAt` build this label.
4. **Rename** turns the row into a text field with save and cancel buttons. The name is trimmed, limited to 50
   characters, and cannot be saved empty or unchanged. Escape cancels.
5. **Remove** asks for a second press on a red "Remove" button before the passkey is deleted.
6. After every change the list is loaded again from the server instead of being edited locally. The result is shown as
   a chip with an icon, styled like the profile update confirmation: green with a tick and the `status` role for success,
   red with a warning sign and the `alert` role for errors.
7. While one request runs, all other passkey buttons are disabled, so two changes cannot overlap.

### Fresh sign-in for sensitive changes

The server treats renaming and removing a passkey as sensitive. It accepts them only if the session was created in the
last 5 minutes and otherwise answers 403. The client recognises this status, hides the generic error and shows the rule
with a "Sign in again" button, which signs the user out and opens the sign-in page. Adding a passkey only needs a
signed-in session.

### Answers from Better Auth

The Better Auth client does not describe the shape of the list, rename and delete answers, so `AuthRepository` checks
them with small Zod schemas in `passkey.schemas.ts` through `validateAuthResponse`. The schemas keep only the id, name
and creation date, so the public key and other credential data never reach the components. `executeAuthOperation` now
also keeps the HTTP status and the error code of a Better Auth error, which is how the 403 above and a cancelled
dialog are recognised.

### Links

`SettingsLinks` shows the privacy policy, the terms of service and the about page as full-width panel rows with icons,
the same rows as the items of the profile menu. These
are the same public pages linked under the sign-in form.

## Why it was done this way

- **Passkeys are added after sign-in.** A passkey must belong to a known account. Registration only through Google or
  GitHub stays the rule, and a signed-in user can then add a passkey for faster sign-ins later.
- **A popover, not a page.** Passkeys and the legal links are small and rarely used. A panel next to the menu keeps the
  user on the current page.
- **Reload instead of local edits.** The server owns the list. Loading it again after each change avoids a client copy
  that could drift from the database.
- **A second press to remove.** A removed passkey stops working at once and has to be created again on its device, so
  one accidental press should not do it.
- **Fresh sign-in.** A stolen but older session cannot remove or rename the user's passkeys.
- **Focus on the panel after a mouse click.** By default the popover focuses its first focusable element. While the
  passkeys load, "Add passkey" is disabled, so focus landed on the privacy policy link, and the row looked hovered
  without being touched. Focusing the panel itself avoids this for mouse and touch users, while keyboard users still
  start on the first control.
- **A quiet add action.** The list of passkeys is the content of the section. A raised full-width button drew more
  attention than the list itself, so the add action is a plain row like the links below it.
- **Validation at the boundary.** The library answers are not typed, so they are checked once in the repository and
  stay typed everywhere else.

## Connections

- The menu button follows the main menu rules described in the main menu chapter.
- Passkey sign-in and the Better Auth client are described in the sign-in chapter.
- The server's passkey plugin, its rate limits and the fresh-session rule are described in the server's authentication
  chapter.

## Limits

- The relying party of a passkey is the client's domain, taken from the first entry of the server's `CLIENT_ORIGINS`.
  Passkeys created on one domain do not work on another, for example on `localhost` and on the deployed site.
- Unnamed passkeys are told apart only by their date. The authenticator model is not shown, because many devices hide
  it.
