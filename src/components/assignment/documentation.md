---
title: Choosing a garden in the client
repository: client
chapter: implementation
order: 510
files:
  - src/app/(main)/assign/
  - src/components/assignment/
  - src/services/assignment/
related:
  - server/src/services/crud/visualisation-pending/documentation.md
  - server/src/services/crud/ownership/documentation.md
  - client/src/lib/canvas-layer/documentation.md
  - client/src/features/payment/documentation.md
---

# Choosing a garden in the client

## What was done

After paying, a user chooses their garden on the assignment page. The page generates three gardens, lets the user
browse them one at a time, request three more as often as they like, select one and confirm it. The confirmed garden
becomes the user's own, and the user goes to the home page.

## How it works

### The page

`/assign` shows `AssignmentFlow` only to a user without a garden. A user who already has one sees
`AssignedAccountBlock` instead, which links to their garden. The route sets `instant = false`, Next.js's prefetch
setting for a route segment, so it is not prefetched as an instant route.

### Generating gardens

1. On first open, `useAssignmentFlow` asks `AssignmentService` for three gardens. `AssignmentRepository` checks the
   query with the shared schema and sends `GET /generate?count=3`.
2. The server answers with the gardens, the grid sizes and a **pending ID** that names this selection session.
3. The hook accepts the answer only if it holds exactly three gardens and a pending ID.
4. **Show three more** sends `GET /generate?count=3&pendingId=<id>`. The answer must carry the same pending ID, and its
   gardens are added to the end of the list.

A request already running blocks a second one, and the first request is sent only once, even when React runs the
effect twice in development.

### Browsing and selecting

The gardens form a carousel. **Previous** and **Next** move between them, and a label shows "Garden 2 of 6". Each
garden is drawn by `GardenVisualisation`. **Select** marks the current garden. While a garden is selected, the
navigation and **Show three more** are locked, so the user confirms what they see.

### Confirming

1. **Confirm and assign** sends `POST /assign` with the selected garden's ID and the pending ID.
2. The service accepts the answer only if the server confirms the assignment.
3. The hook marks the user as having a garden in the ownership store, so the other pages know at once, and replaces the
   page with the home page.

### Errors

Every failure shows a message with **Try again**, which repeats the step that failed: the first batch, the next batch
or the assignment. The message is the server's own when it gives one. The error block sits at the bottom of the
container, under the garden and the confirm button, so the garden keeps its place when an error appears.

## Why it was done this way

- **Three at a time.** Generating a garden takes server time and storage. Small batches keep the first answer quick,
  and the user asks for more only when none of the shown gardens fit.
- **One pending ID per session.** The server keeps the generated gardens under the pending ID and lets the user assign
  only one of them. Checking that every batch carries the same ID stops gardens from two sessions being mixed.
- **Locking after selection.** The confirm button acts on the selected garden. Locking the carousel means the garden
  on the screen is always the one that will be assigned.
- **Replacing the page.** After assignment, going back would show a page that no longer applies, so the history entry
  is replaced instead of added.

## Connections

- The server's generate and assign routes create the gardens, keep them for the session and record the ownership.
- `GardenVisualisation` draws each garden.
- The ownership store is described with the owned garden pages.
- The payment page is where a user without a paid payment is sent.

## Limits

- The list of generated gardens lives only in the page. Reloading the page starts a new session with three new
  gardens.
