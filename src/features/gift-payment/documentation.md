---
title: Gifts in the client
repository: client
chapter: implementation
order: 490
files:
  - src/app/(main)/present/
  - src/components/gift-payment/
  - src/features/gift-payment/
  - src/services/gift-payment/
related:
  - server/src/services/crud/garden-payment/documentation.md
  - client/src/features/payment/documentation.md
  - client/src/components/header/documentation.md
---

# Gifts in the client

## What was done

A signed-in user can pay for someone else's garden. The **Send a gift** page takes the recipient's email address,
creates a gift payment, confirms it in development and shows whether the invitation email was delivered. The **Hall of
Glory** page lists every gift the user has sent.

## How it works

### Sending a gift

1. `GiftRecipientForm` checks the address with the shared `CreateGardenGiftPaymentRequestSchema` before it sends
   anything. An invalid address shows a red chip under the field. A note under the field tells the payer that the
   recipient will see the payer's email address on the payment page, because the server sends it with the paid gift.
2. `useGiftCheckout` sends `POST /payments/gifts`. It accepts the answer only if it is a gift and still waiting.
   Otherwise it shows "The server did not confirm a pending gift payment.".
3. After that, the field is locked and `GiftCheckoutPanel` shows the address with a status icon:

| Payment state | Invitation        | Icon    | Action                                  |
| ------------- | ----------------- | ------- | --------------------------------------- |
| Waiting       | Not sent yet      | Clock   | Confirm the test payment, when allowed. |
| Waiting       | Test payments off | Warning | None.                                   |
| Paid          | Sent              | Tick    | None.                                   |
| Paid          | Not sent          | Warning | Send the invitation again.              |

4. **Confirm** sends `POST /payments/<id>/mock-confirm`, and **send again** sends
   `POST /payments/<id>/invitation/retry`. Both accept only a paid gift as the answer.

Before each action, the hook checks again that the action fits the state on the page. A request already running
blocks a second one, so a double click sends one request.

### The Hall of Glory

1. `useGiftHistory` loads the first 50 gifts with `GET /payments/gifts?page=1&pageSize=50`.
2. Each gift is a card with the recipient's address, two badges and dates:
   - the payment state: waiting, paid, failed, refunded or garden deleted;
   - the invitation state: not sent, sent, failed or not needed;
   - when it was created and, if paid, when it was paid, in the browser's language and time zone.
3. **Load more gifts** appends the next page. The refresh button loads the first page again.

Each request gets a number. An answer that arrives after a newer request started, or after the page closed, is
ignored, so a slow answer can never replace a newer list.

### Talking to the server

`GiftPaymentRepository` checks the request with the shared schemas, sends it with the session cookie and checks the
answer. The address is checked twice on purpose: by the form, to show the user a message, and by the repository,
right before sending. The history query is checked once, in `listGiftHistory`. When the server refuses, it shows the server's own message from the shared error schema, for example that the
recipient already has a garden.

## Why it was done this way

- **The answer must match the step.** After creating, the gift must be waiting. After confirming, it must be paid. A
  different answer means the client and the server disagree, and showing it as a success would mislead the payer.
- **Sending the invitation again.** A failed email does not cancel a paid gift on the server. The payer can send it
  again from the same page instead of paying twice.
- **Numbered requests in the history.** Refresh and load more can overlap. Without the numbers, an old page could
  arrive last and replace the newer list.
- **Server messages.** The server knows why a gift was refused, for example that the recipient already has a garden.
  Showing its message tells the payer what to change.

## Connections

- The server's payment chapter describes the gift rules, the invitation email and the test payment setting.
- The recipient sees the paid gift on the payment page.
- The main menu links to the **Send a gift** page.

## Limits

- Only test payments exist, so a gift costs nothing in development and cannot be bought in production yet.
- The checkout panel forgets the gift when the page is left. The Hall of Glory still lists it.
