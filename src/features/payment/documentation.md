---
title: Payment page in the client
repository: client
chapter: implementation
order: 480
files:
  - src/app/(main)/payment/page.tsx
  - src/components/payment/PaymentView/
  - src/features/payment/
  - src/services/payment/
  - src/utils/result-data.utils.ts
related:
  - server/src/services/crud/garden-payment/documentation.md
  - client/src/features/profile/documentation.md
  - client/src/services/api/documentation.md
---

# Payment page in the client

## What was done

A user needs a paid payment before a garden can be assigned to them. The payment page shows the state of the user's
payment and, in development, lets the user start and confirm a test payment. It also tells a user who received a
garden as a gift that nothing needs to be paid, and who paid for it.

## How it works

### Loading the state

1. `PaymentView` calls `usePayment` when the page opens.
2. The hook asks `PaymentService` for the current payment. `PaymentRepository` sends `GET /payments/current` with the
   session cookie and checks the answer with the shared Zod schema.
3. The answer holds the payment, or nothing, and whether test payments are allowed on this server.

### What the page shows

| State                                 | What the user sees                                                       |
| ------------------------------------- | ------------------------------------------------------------------------ |
| Still loading                         | A spinner.                                                               |
| No payment, test payments allowed     | A button that starts a test payment.                                     |
| No payment, test payments not allowed | A note that payment is not available right now.                          |
| Own payment waiting                   | A note, and a button that confirms the test payment when allowed.        |
| Gift payment waiting                  | A note that the payer must complete it. The user cannot confirm it.      |
| Own payment paid                      | A note that payment is complete, and a link to the home page.            |
| Gift payment paid                     | A gift card with the payer's email address, and a link to the home page. |

Any error is shown above the content with a **Try again** button that loads the state again.

### Starting and confirming

1. **Start.** The hook sends `POST /payments` with an empty body, checked against the shared request schema, and
   shows the new payment.
2. **Confirm.** Before sending, the hook checks again that the payment is the user's own, is waiting and that test
   payments are allowed. If not, it loads the state again and explains that the payment can no longer be confirmed
   here. Otherwise `PaymentService` sends `POST /payments/<id>/mock-confirm` and then loads the payment again with
   `GET /payments/<id>`, so the page shows the state that the server saved.

### Other users of the hook

The garden page shows `NotAssignedAccountBlock` to a user without a garden. It uses the same hook to choose its link:
to the assignment page when the payment is paid, and to the payment page otherwise.

### Shared pieces

`getResultData` turns a result into its data. It throws the first error of a failed result, or an error with the
given text when the data is missing. The payment hook and the profile form use it inside their `try` blocks.

## Why it was done this way

- **The server decides.** The page shows the start and confirm buttons only when the server says test payments are
  allowed, but the server checks this again on every request. The client never decides that a payment is paid.
- **Loading the payment after confirming.** The confirm answer is only used to check that the call worked. The page
  then shows the payment as the server stored it, so it cannot drift from the saved state.
- **Checking again before confirming.** The state on the page may be old, for example after the payer paid in another
  window. The check stops a request that the server would refuse anyway, and gives a clearer message.
- **Ignoring answers after the page closes.** The hook remembers whether the page is still open
  and skips state updates after it closes, so a slow answer does not update a page that is gone.

## Connections

- The server's payment chapter describes the payment rules, the gifts and the test payment setting.
- The gift pages, described in their own chapter, create gift payments that this page then shows to the recipient.
- The API address comes from `ApiService`.

## Limits

- Only test payments exist. There is no real payment provider and no card form.
- Error messages from failed requests are shown to the user as they are, for example "The payment request failed
  (409).".
