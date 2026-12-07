---
title: Client configuration, API addresses and logging
repository: client
chapter: implementation
order: 410
files:
  - env-vars/env.schema.ts
  - scripts/check.ts
  - scripts/env-validate.ts
  - src/services/api/
  - src/services/env/
  - src/services/logger/
  - src/types/static-texts.types.ts
  - src/utils/class-names.utils.ts
related:
  - server/src/services/env/documentation.md
  - shared/src/errors/documentation.md
---

# Client configuration, API addresses and logging

## What was done

The client is a Next.js web application. It needs two settings: the address of the server API and the public
address of the site itself. This module checks those settings, builds every server address from them, and gives the
rest of the client one way to write to the browser console. It also holds two small shared building blocks: the type
for text files and the helper that joins Tailwind class names.

## How it works

1. `env.schema.ts` lists the two settings, `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SITE_URL`. Each must be a bare
   `http` or `https` origin: no user name, password, path, query or fragment.
2. `env-validate.ts` checks the settings before the client starts, is built, and before every commit. `check.ts` runs
   ESLint and the TypeScript compiler at the same moments. If either fails, the step stops.
3. While the client runs, `EnvService` reads a setting. Next.js copies `NEXT_PUBLIC_` variables into the browser code
   when the client is built, so the service lists both variables by name and checks them once, when the file loads.
   Every read returns the shared result shape: success with the value, or failure with the error.
4. `ApiService.getUrl(path)` builds a server address. It removes leading slashes from the path, resolves it against the
   API origin, and refuses the result if it points to another origin.
5. `readJsonResponseBody(response)` in `api.utils.ts` reads an answer as JSON only when its type is JSON, and returns
   `null` otherwise or when the JSON is broken. Repositories that read the body before they look at the status use
   it, so an HTML error page from a proxy, for example a 502 during a deployment, becomes a request error with its
   real status instead of a JSON parser message.
6. `LoggerService` writes to the browser console. Hooks call `report` with an operation name and a result: a success
   writes one information line, a failure writes the name and every error with its status.
7. `StaticTexts` describes a `texts.ts` file: nested objects of strings, lists of strings, or functions that build a
   string. `cn` joins class names with `clsx` and removes Tailwind classes that cancel each other with `tailwind-merge`.

Each service has a container file that creates one instance and returns it from a `get...Service` function, so the
whole client shares the same instance.

**Docker image.** `next.config.ts` sets `output: 'standalone'`, so the build produces a small `server.js` with only the
packages the pages need. The `Dockerfile` takes both settings as build arguments, checks them with `env-validate.ts`,
builds the app, and copies only the standalone output, the static files and `public/` into the final image, which runs
as the unprivileged `node` user. Because the settings are copied into the code at build time, one image works with one
API address and one site address; another address needs another build.

## Why it was done this way

- **Check settings early.** A wrong API address would show up only as failed requests in the browser. Checking it
  before start, build and commit turns it into a clear message for the developer.
- **Only origins.** If a path were allowed in the API address, a missing or extra slash could quietly send requests to
  the wrong place. Allowing only an origin and resolving every path against it removes that risk.
- **Same-origin check.** A path such as `//other-site.example/x` would otherwise resolve to another site. Refusing any
  address outside the API origin means the client never sends its cookies to a site it does not know.
- **The shared result shape.** The services return success or failure instead of throwing, like the server and the
  shared package. A hook can show an error message without a `try` block around every call.
- **One logger.** Writing through one service keeps the console messages in the same format as the server's, which
  makes a problem easier to follow from the browser to the server.

## Connections

- The result shape and `handleError` come from the shared package's errors module.
- The server has its own configuration module with the same structure.
- Every client service that calls the server gets its addresses from `ApiService`.

## Limits

- `check.ts` does not run Prettier, so formatting is not checked before a commit, unlike on the server.
- Each of the nine repositories still has its own copy of the request code. Moving it into `ApiService` would make
  such fixes a single change.
- An API address that is not a URL at all stops the settings check with an exception instead of a readable message.
