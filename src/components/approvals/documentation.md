---
title: Garden sharing approvals in the client
repository: client
chapter: implementation
order: 540
files:
  - src/app/(main)/approvals/page.tsx
  - src/components/approvals/
  - src/features/approvals/
  - src/services/garden-sharing/
related:
  - server/src/services/crud/garden-sharing/documentation.md
  - shared/src/schemas/routes/payments/documentation.md
  - client/src/components/ownership/SharedGardenAccess/documentation.md
---

# Garden sharing approvals in the client

## What was done

Garden owners can let other users see their garden. The approvals page has three tabs: **Find by code**, to look up
another user by their profile code and ask for access to their garden; **Shared with me**, the requests the user has
sent and the gardens they can see; and **My viewers**, the requests the user has received and the people who can see
their garden.

## How it works

### Finding a person

1. The user types a 16-character profile code. The field turns the letters to capitals and shows an error once 16
   characters are typed and the code is still invalid. The length, the field's `maxLength` and the texts come from
   the shared `PROFILE_LOOKUP_CODE_LENGTH`, so they follow the shared rule.
2. When the code passes the shared `ProfileLookupCardRequestSchema`, `useSearchSection` waits 350 ms and sends
   `POST /sharing/lookup`. Typing again cancels the waiting lookup, and each lookup gets a number, so a late answer for
   an old code is ignored.
3. The result is a profile card with the person's picture and name and two arrows: whether they can see the user's
   garden, and whether the user can see theirs. Looking up one's own code shows the card with a **You** badge and no
   action.

### Asking for access

The card's round button sends `POST /sharing/requests` with the code. Its icon and label follow the state:

| State                | Icon    | Button   |
| -------------------- | ------- | -------- |
| Sending              | Spinner | Disabled |
| Sent now             | Tick    | Disabled |
| Already has access   | Tick    | Disabled |
| A request is waiting | Clock   | Disabled |
| Otherwise            | Send    | Enabled  |

After a successful request, the card shows a waiting request. An error appears under the card. Both belong to the code
they were sent for, so they disappear when the code changes.

### The two lists

`SharingListsTab` serves both list tabs. The `scope` decides which direction each list shows:

| Tab            | Requests list                         | Access list                      |
| -------------- | ------------------------------------- | -------------------------------- |
| Shared with me | Requests I sent: cancel               | Gardens I can see: view          |
| My viewers     | Requests I received: reject or accept | People who see my garden: revoke |

1. `useSharingListsTab` loads the first 50 entries of both lists at once with `GET /sharing/requests` and
   `GET /sharing/grants`.
2. Each list shows a count, with `+` when more pages exist, and a button that loads the next page.
3. Accepting and rejecting send a `POST` to `/sharing/requests/<id>/accept` or `/decline`. Cancelling sends a
   `DELETE` to `/sharing/requests/<id>`, and revoking sends a `DELETE` to `/sharing/grants/<id>`. Every action then
   reloads both lists.
4. Only one action or load runs at a time. The other buttons are disabled meanwhile.

**View garden** opens the shared garden page for that grant.

## Why it was done this way

- **Profile codes instead of names or emails.** A code must be given by its owner, so nobody can find a person by
  guessing their name, and the email address stays private.
- **Search while typing.** The code has a fixed length and a known shape. Searching on its own when it is complete
  saves a button, and the short wait avoids a request per key press.
- **Requests and approval.** Access to a garden is never granted by the person who wants it. The owner sees each
  request and decides.
- **Reloading after each action.** An accepted request moves from one list to the other on the server. Loading both
  lists again shows exactly what the server stored.
- **One component for both list tabs.** The two tabs differ only in the direction of each list and the actions on each
  entry, so one component with a scope keeps them consistent.

## Connections

- The server's garden sharing chapter describes the requests, the grants and the lookup limit.
- The shared payments and sharing schemas define the requests and answers.
- The shared garden page shows a garden through a grant from the access list.
- The profile store gives the user's own code, used to spot a lookup of oneself.

## Limits

- The lists do not refresh on their own. A request received while the page is open appears after **Reload**.
- The page loads at most 50 entries per list at a time.
