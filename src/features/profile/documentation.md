---
title: Profile page in the client
repository: client
chapter: implementation
order: 470
files:
  - src/app/(main)/profile/page.tsx
  - src/app/(main)/profile/profile-page.styles.ts
  - src/components/profile/ProfileEditForm/
  - src/features/profile/
  - src/services/profile/
  - src/types/feedback-message.types.ts
  - src/utils/error-message.utils.ts
related:
  - server/src/services/crud/profile/documentation.md
  - client/src/components/header/documentation.md
  - client/src/services/api/documentation.md
---

# Profile page in the client

## What was done

The profile page lets a signed-in user change the name others see, write a short bio and upload a profile image. It
also shows the user's lookup code, which other users type to find them, with a button that copies it.

## How it works

### Loading the profile

1. `ProfileEditForm` calls `useEditProfile` when the page opens.
2. The hook asks `ProfileService` for the profile. The service passes the call to `ProfileRepository`, which sends
   `GET /profile` with the session cookie and checks the answer with the shared Zod schema.
3. The profile goes into `useProfileStore`, a small zustand store. The main menu reads the same store, so a saved name
   or image shows there at once.
4. The form fills its fields from the profile. A profile that was never set up starts with empty fields.

While the profile loads, the page shows a spinner. If loading fails, it shows an error instead of the form.

### Saving

1. `react-hook-form` checks the fields with `profileEditSchema`: the name uses the shared rule, and the bio is either
   empty or 1 to 280 characters. An empty bio is sent as `null`, which clears it.
   The field errors are the schema's own messages: the shared wording for the name and the client schema's wording
   for the bio. The form has no second copy of them.
2. If the user picked a new image, the hook checks its type and size once with the shared upload schema. A wrong
   file stops the save with a message before anything is sent, and the checked values are passed to
   `ProfileService.uploadAvatar`.
3. The hook sends `PATCH /profile` with the name and the bio, and puts the answer in the store.
4. If the user picked a new image, the upload runs after the text is saved, in three steps:
   1. `POST /profile/avatar/upload` with the file type and size. The server answers with a one-time upload address.
   2. The browser sends the file straight to that address with `PUT`.
   3. `POST /profile/avatar/finalize` tells the server the upload is complete, and the new image goes into the store.
5. The form shows one message: "Profile updated.", a written error, or a note that the text was saved but the image
   was not. The technical error goes to the logger only.

The file picker's `accept` list and the hint text are built in `profile-avatar.constants.ts` from the shared
`PROFILE_AVATAR_CONTENT_TYPES` and `PROFILE_AVATAR_MAX_BYTE_SIZE`, so they follow the shared upload rule.

Before the upload, the browser shows a preview of the chosen file from a temporary object address. The hook releases
that address when the preview changes or the form closes.

### The lookup code

`useCopyLookupCode` copies the code to the clipboard and shows a tick for two seconds. If the browser refuses, it shows
an error under the code. The main menu's profile dropdown uses the same hook.

### Shared pieces

- `FeedbackMessage` is the type of a message under a form: its kind, error or success, and its text. The profile form,
  the accent colour picker and the sign-in buttons use it.
- `getErrorMessage` returns the error's own text, or a fallback text when the thrown value is not an `Error`. It is
  used for log messages only; users see the written texts from `texts.ts`.

## Why it was done this way

- **Text first, image second.** The text fields are small and almost always succeed. Saving them first means a failed
  upload does not lose the user's new name or bio, and the message says exactly which part failed.
- **Upload straight to storage.** The file goes to the storage address the server signed, not through the API server.
  The server only checks the type and size before it signs, and confirms the upload afterwards.
- **One store for the profile.** The profile page and the main menu show the same data. A shared store keeps them in
  step without a second request.
- **Repository and service.** Components never call `fetch`. The repository knows the addresses and the schemas, and
  the service combines the three upload steps, so the hook only deals with results.

## Connections

- The server's profile routes check the session, store the profile and sign the upload address.
- The API address comes from `ApiService`.
- The main menu reads `useProfileStore` and uses `useCopyLookupCode`.
- Account deletion lives under the same `/profile` address and is described in its own chapter.

## Limits

- The bio message is written in the client schema. It matches the shared schema's wording, but it is a separate copy.
