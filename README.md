# Resonance — Concert Booking Frontend

Angular 21 + Tailwind CSS prototype for the Spring Boot backend in
`../concert-booking-server`. Built for a bachelor thesis.

## Stack

- **Angular 21.2** (standalone components, signals, zoneless change detection,
  new control flow `@if/@for/@switch`)
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **Bun-friendly** scripts (npm is the default; Bun was not installed in the
  scaffolding environment, so npm/Angular CLI was used — see "Using Bun" below)

## Project layout

```
src/
├── environments/
│   ├── environment.ts          # dev config (apiBaseUrl, auth cookie name)
│   └── environment.prod.ts     # prod config (swapped via angular.json fileReplacements)
├── app/
│   ├── app.ts / app.config.ts / app.routes.ts
│   ├── core/
│   │   ├── models/             # ConcertEvent, AuthUser, RegisterRequest, ...
│   │   ├── services/
│   │   │   ├── event.service.ts            # GET /api/events, POST /api/events/{id}/bookings
│   │   │   ├── auth.service.ts             # placeholder /api/auth/* + Heidi Wallet
│   │   │   ├── booking-state.service.ts    # session-only "have I booked this?" set
│   │   │   └── cookie.service.ts           # tiny SSR-safe cookie helper
│   │   └── guards/auth.guard.ts            # authGuard + guestGuard
│   ├── layout/header.component.ts          # sticky top bar, logout
│   └── features/
│       ├── auth/auth-page.component.ts     # Login/Register tabs + Heidi Wallet
│       └── events/
│           ├── events-page.component.ts    # list + states + booking
│           └── event-card.component.ts     # individual card
├── styles.css                  # Tailwind import + design tokens + utilities
└── index.html
proxy.conf.json                 # /api -> http://localhost:8080 during ng serve
```

## Run locally

```bash
# Install deps (npm)
npm install

# Start the Spring Boot backend in another terminal first (port 8080),
# then start the dev server (proxies /api -> :8080):
npm run start
# open http://localhost:4200

# Production build
npm run build:prod
# outputs to dist/concert-booking-frontend/
```

### Using Bun

Bun was not available where this project was generated, so the lockfile is npm's
`package-lock.json`. The npm scripts work with Bun out of the box:

```bash
bun install                 # generates bun.lock
bun run start               # same as `ng serve`
bun run build:prod
# or use the explicit aliases:
bun run bun:start
bun run bun:build
```

If you'd like to commit to Bun-only, delete `package-lock.json` after
`bun install`.

## API contract assumed

| Method | Path                                  | Body                | Notes                                    |
| ------ | ------------------------------------- | ------------------- | ---------------------------------------- |
| GET    | `/api/events`                         | —                   | List of `ConcertEvent`                   |
| GET    | `/api/events/{id}`                    | —                   | Single event                             |
| POST   | `/api/events/{eventId}/bookings`      | `{ "userId": 1 }`   | Returns the updated event                |
| POST   | `/api/auth/login` *(placeholder)*     | `{ email, password }` | Returns `{ user, token? }`             |
| POST   | `/api/auth/register` *(placeholder)*  | `{ firstName, lastName, email, birthDate }` | Returns `{ user, token? }` |
| POST   | `/api/auth/heidi/login` *(placeholder)*    | `{}`           | Wallet-based login                       |
| POST   | `/api/auth/heidi/register` *(placeholder)* | `{}`           | Wallet-based register                    |

Auth endpoints are **not** implemented on the backend yet. `AuthService` calls
them and, while they 404, falls back to a synthetic session (`userId: 1`,
matching the `DemoDataInitializer`) so the prototype is demoable end-to-end.
Replace `fallbackOrError()` once real auth ships.

## Auth cookie

- Name configurable via `environment.authCookieName` (default `concert_auth`).
- Set by `AuthService.persist()` after a successful login/register.
- Cleared by `AuthService.logout()`.
- Read synchronously by `authGuard` (`src/app/core/guards/auth.guard.ts`).
- `guestGuard` does the inverse: prevents an already-signed-in user from
  reaching `/auth`.

> The cookie is **only a UI marker** — replace with a real session/JWT cookie
> issued by the backend when wiring real authentication.

## Per-user booking state

The backend response (`ConcertEventResponse`) does not currently include a
per-user "have I booked this?" flag. The frontend:

1. Prefers `event.bookedByCurrentUser` if the backend sends it.
2. Falls back to an in-memory `BookingStateService` for the current app session.

To migrate to a server-side source of truth, add a `bookedByCurrentUser`
boolean to `ConcertEventResponse.java`, expose it on `GET /api/events`, and
delete `BookingStateService` plus the call to `this.bookings.has(...)` in
`events-page.component.ts`. The `event-card.component.ts` template needs no
changes.

## Configuration knobs

- `src/environments/environment.ts`
  - `apiBaseUrl` — empty string for dev (relies on `proxy.conf.json`).
  - `authCookieName` — change if you want a different cookie name.
- `proxy.conf.json` — point the dev server at a different backend.
- `angular.json > architect.build.configurations.production` — production
  budgets and `fileReplacements` for `environment.prod.ts`.

## Theming

The dark "stage" feel is driven entirely from `src/styles.css`:

- CSS custom properties under `@theme { ... }` (panel/border/text/neon colors).
- Component classes: `.card`, `.btn-primary`, `.btn-ghost`, `.btn-heidi`,
  `.field`, `.label`, `.chip`, `.neon-text`, `.neon-ring`, `.glass-panel`.

To rebrand, change those tokens; component templates should mostly need no
edits.

## Known limitations / future work

- Real auth endpoints not implemented (intentional — see task brief).
- No per-user "my bookings" page yet. The temporary booking state is available
  in `BookingStateService` if you want to add one before the backend exposes it.
- Tests: a single smoke test (`app.spec.ts`) ships; expand once real services
  are wired.
- SSR/Prerendering not enabled (scaffolded with `--ssr=false` to keep the
  prototype simple). Direct browser access is limited to guarded cookie helpers.
