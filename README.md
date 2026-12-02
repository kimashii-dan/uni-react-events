# EventHub

EventHub is an event discovery and registration app for Kazakhstan. Users browse 120 events (concerts, conferences, workshops, sport, theatre, festivals, meetups and exhibitions) in six cities. They can search, filter and sort events, save favorites, register for events with limited seats, manage their registrations, and see statistics on a dashboard. The app is an installable PWA that keeps working offline for events the user has already viewed.

- **Live app:** https://eventhub-one-smoky.vercel.app
- **Live API:** https://eventhub-api-three.vercel.app/api (health check: https://eventhub-api-three.vercel.app/api/health)

## Features

| Requirement | Implementation |
| --- | --- |
| Public deployment | Client and API on Vercel, PostgreSQL on Neon |
| Routing | `createBrowserRouter` with a shared `Layout`, nested routes, the dynamic route `/events/:id`, a protected route group and a custom 404 page |
| Lazy loading | Dashboard, Registrations and Profile load with `React.lazy` + `Suspense` |
| Primary entity (100+ items) | 120 seeded events. The list endpoint does search, 5 filters, sorting and pagination in the database |
| Item details (7+ fields) | Image, title, description, category, city, venue, format, date and time, price, seats left / capacity, Sold out badge |
| Secondary entity, full CRUD | Registrations: create on Event Details; read, edit and delete on `/registrations`, with validation, loading, error and success feedback |
| Custom business operation | Registering takes seats. One database transaction checks that the event exists and hasn't started, that enough seats are left, and that the user isn't already registered, then creates the registration and updates `seatsTaken`. Editing and cancelling adjust the seats too |
| Search, filters, sorting, pagination | Search with a 400 ms debounce. Filters: category, city, format, price range and only available. Sort by date or price, ascending or descending. Page size 6, 12 or 24. Everything is kept in the URL with `useSearchParams` |
| Stale responses | `useFetch` aborts the previous request and ignores responses for outdated keys. Unchanged queries make no request |
| Authentication | Custom JWT auth (bcrypt, 7-day tokens) checked on the server. Signup validates the email, password rules and password confirmation |
| Protected routes | `ProtectedRoute` sends guests to `/login` and returns them to the page they wanted after login |
| Personalized data | Favorites: guests keep them in `localStorage`, signed-in users store them through the API. Registrations belong to each user; another user's id returns 404 |
| Profile | Account info, favorites with remove, recent registrations |
| Global state | `AuthContext` (user, token, status, error) and `FavoritesContext` |
| Custom hooks | `useDebounce`, `useFetch`, `useEventsQuery`, `useRegistrations`, `useFavorites`, `useAuth`, `useOnlineStatus` |
| Caching | In-memory API cache with a 60 s TTL, cleared after any registration change, plus service worker runtime caches |
| PWA | Manifest, icons, auto-updating service worker, precached app shell, NetworkFirst for the events API, CacheFirst for images, a dedicated offline page and an online/offline badge |
| Dashboard | 4 stat cards, plus bar charts by category and by city. Clicking a bar opens the events list with that filter |

## Tech stack

- **Client:** React 19, TypeScript (strict), Vite, React Router, React Context, Tailwind CSS 4, `vite-plugin-pwa` (Workbox), `@vite-pwa/assets-generator`
- **Server:** Node.js 22, Express 5, Prisma 6, PostgreSQL (Neon), zod, jsonwebtoken, bcryptjs, cors, @faker-js/faker (seed), tsx

## Project structure

```
server/
  prisma/schema.prisma, prisma/seed.ts, prisma/migrations/
  src/index.ts            Express app (exported for Vercel; listens locally)
  src/lib/                Prisma client, JWT helpers
  src/middleware/         requireAuth, error handler
  src/schemas/            zod request schemas
  src/routes/             auth, events, registrations, favorites, stats
client/
  src/types/              data models
  src/constants.ts        categories, cities, sort options, page sizes
  src/services/           API wrapper, storage (the only localStorage access), cache, one service per resource
  src/context/            AuthContext, FavoritesContext
  src/hooks/              custom hooks
  src/components/         reusable UI (forms, cards, loader, errors, charts)
  src/pages/              one file per page
  src/styles/index.css    Tailwind entry and theme tokens
```

Components only render and handle user input. Fetching, caching, persistence and business logic live in services and hooks.

## Setup

Prerequisites: Node.js 22+ and a PostgreSQL database (Neon was used).

### Server

```bash
cd server
npm install                 # also runs prisma generate
cp .env.example .env        # fill in the values
npm run db:deploy           # apply migrations and seed 120 events (safe to re-run)
npm run dev                 # http://localhost:3000/api
```

Other scripts: `npm run typecheck`.

### Client

```bash
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000/api
npm run dev                 # http://localhost:5173
npm run build && npm run preview -- --port 5173   # production build with the service worker
npm run generate-pwa-assets # regenerate icons from public/logo.svg
```

The API allows CORS from `CLIENT_URL` and `http://localhost:5173`, so run the preview on port 5173 locally.

## Environment variables

| Variable | Where | Description |
| --- | --- | --- |
| `DATABASE_URL` | server | Pooled PostgreSQL connection string, used at runtime |
| `DIRECT_URL` | server | Direct PostgreSQL connection string, used for migrations |
| `JWT_SECRET` | server | Secret used to sign JWTs |
| `CLIENT_URL` | server | Allowed CORS origin, the deployed client URL |
| `PORT` | server | Local port (default `3000`) |
| `VITE_API_URL` | client | API base URL, e.g. `http://localhost:3000/api` |

## API

Base URL: `/api`. All bodies are JSON. Protected endpoints need `Authorization: Bearer <token>`.

Errors always have this shape:

```json
{ "error": { "message": "Not enough seats" } }
```

| Status | Meaning |
| --- | --- |
| 400 | Validation error (invalid body or query) |
| 401 | Missing, invalid or expired token; wrong credentials |
| 404 | Resource not found, or it belongs to another user |
| 409 | Conflict: email taken, already registered, not enough seats, event already started |
| 500 | Unexpected server error |

### Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | – | Health check, returns `{ "ok": true }` |
| POST | `/auth/signup` | – | Create an account |
| POST | `/auth/login` | – | Log in |
| GET | `/auth/me` | ✓ | Current user |
| GET | `/events` | – | List events (search, filters, sort, pagination) |
| GET | `/events/:id` | – | Event details |
| GET | `/registrations` | ✓ | My registrations, newest first, with the event |
| POST | `/registrations` | ✓ | Register for an event (the business operation) |
| PATCH | `/registrations/:id` | ✓ | Change tickets or the note |
| DELETE | `/registrations/:id` | ✓ | Cancel a registration |
| GET | `/favorites` | ✓ | My favorites, with the event |
| POST | `/favorites/:eventId` | ✓ | Add a favorite (idempotent) |
| DELETE | `/favorites/:eventId` | ✓ | Remove a favorite |
| GET | `/stats` | ✓ | Dashboard statistics |

### Auth

`POST /auth/signup`

```json
{ "name": "Aigerim", "email": "aigerim@example.kz", "password": "Passw0rd!" }
```

The email must be valid. The password needs at least 8 characters, a number and a special character. Returns `201`, or `409` if the email is taken:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "cmx6jvjg00000tw6w236lyb3m", "name": "Aigerim", "email": "aigerim@example.kz", "createdAt": "2026-12-02T20:00:08.000Z" }
}
```

`POST /auth/login` with `{ "email", "password" }` returns the same shape, or `401` on bad credentials. `GET /auth/me` returns `{ "user": { ... } }`. Tokens expire after 7 days.

### Events

`GET /events` query parameters:

| Param | Values | Default |
| --- | --- | --- |
| `search` | Case-insensitive match on title, description or venue | – |
| `category` | `concert`, `conference`, `workshop`, `sport`, `theatre`, `festival`, `meetup`, `exhibition` | – |
| `city` | `Almaty`, `Astana`, `Shymkent`, `Karaganda`, `Aktobe`, `Atyrau` | – |
| `format` | `offline`, `online` | – |
| `minPrice`, `maxPrice` | Integers, KZT | – |
| `available` | `true`: only future events with seats left | – |
| `sort` | `startsAt`, `price` | `startsAt` |
| `order` | `asc`, `desc` | `asc` |
| `page` | ≥ 1 | `1` |
| `pageSize` | 1–48 | `12` |

Example: `GET /events?category=concert&city=Almaty&available=true&sort=price&order=desc&page=1&pageSize=6`

```json
{
  "items": [
    {
      "id": "cmx6jub1s001htwikb60gl463",
      "title": "JavaScript Meetup: Astana",
      "description": "…",
      "category": "meetup",
      "city": "Astana",
      "venue": "Barys Arena",
      "format": "offline",
      "startsAt": "2026-12-03T14:30:00.000Z",
      "price": 2000,
      "capacity": 200,
      "seatsTaken": 120,
      "seatsLeft": 80,
      "imageUrl": "https://picsum.photos/seed/cmx6jub1s001htwikb60gl463/800/450",
      "createdAt": "2026-12-02T19:58:00.000Z"
    }
  ],
  "total": 37,
  "page": 1,
  "pageSize": 6,
  "totalPages": 7
}
```

`GET /events/:id` returns one event in the same shape (with `seatsLeft`), or `404`.

### Registrations

`POST /registrations`

```json
{ "eventId": "cmx6jub1s001htwikb60gl463", "tickets": 2, "note": "Front row please" }
```

`tickets` is 1–5 and `note` is optional (up to 500 characters). Everything runs in one transaction. It returns `404` if the event doesn't exist, `409` if it has already started, if there are not enough seats, or if you are already registered. On success it returns `201` with the registration and the updated event:

```json
{
  "id": "cmx6k1a2b0001tw6wq9x8y7z6",
  "userId": "cmx6jvjg00000tw6w236lyb3m",
  "eventId": "cmx6jub1s001htwikb60gl463",
  "tickets": 2,
  "note": "Front row please",
  "createdAt": "2026-12-02T21:10:00.000Z",
  "updatedAt": "2026-12-02T21:10:00.000Z",
  "event": { "id": "cmx6jub1s001htwikb60gl463", "seatsTaken": 122, "seatsLeft": 78, "...": "..." }
}
```

`PATCH /registrations/:id` takes `{ "tickets"?: number, "note"?: string }`, with at least one field. When `tickets` changes, the event's seats change by the difference and are checked first (`409 Not enough seats`). It isn't allowed once the event has started. Returns the updated registration with its event.

`DELETE /registrations/:id` removes the registration and gives its seats back. Returns `204`. Another user's registration id returns `404`.

### Favorites

`GET /favorites` returns `[{ id, userId, eventId, createdAt, event }]`. `POST /favorites/:eventId` returns `201` with the favorite, even if it already exists. `DELETE /favorites/:eventId` returns `204`.

### Stats

`GET /stats`

```json
{
  "totalEvents": 120,
  "upcomingEvents": 102,
  "myTickets": 3,
  "mySpent": 6000,
  "byCategory": [{ "category": "concert", "count": 16 }],
  "byCity": [{ "city": "Almaty", "count": 12 }]
}
```

## Data models

**User:** `id` (cuid), `email` (unique), `passwordHash`, `name`, `createdAt`. The API never returns `passwordHash`.

**Event:** `id`, `title`, `description`, `category` (enum), `city` (enum), `venue`, `format` (`offline` | `online`), `startsAt`, `price` (KZT, 0 = free), `capacity`, `seatsTaken`, `imageUrl`, `createdAt`. Responses also include the computed `seatsLeft = capacity − seatsTaken`.

**Registration:** `id`, `userId`, `eventId`, `tickets` (1–5), `note` (optional), `createdAt`, `updatedAt`. Unique per `(userId, eventId)`.

**Favorite:** `id`, `userId`, `eventId`, `createdAt`. Unique per `(userId, eventId)`.

Deleting a user or an event also deletes their registrations and favorites.

## Caching and offline

- **In-memory cache** (`client/src/services/cache.ts`): event lists and details are cached for 60 s, keyed by the normalized query. Creating, editing or deleting a registration clears every `events` entry, so seat counts are fresh.
- **Service worker** (Workbox through `vite-plugin-pwa`, auto-updating):
  - The app shell and static assets are precached, including the lazy page chunks. Navigations fall back to `/index.html`.
  - `GET /api/events` and `/api/events/:id` use NetworkFirst (cache `api-events`), so lists and events you viewed before still load offline.
  - picsum images use CacheFirst (cache `images`, at most 200 entries).
- **Offline UI:** the header shows an Online/Offline badge. When a request fails offline and nothing is cached, the Offline page content appears (also available at `/offline`). If the session couldn't be restored because you were offline, it is restored automatically when you reconnect.

## Deployment

- **Database:** Neon project `eventhub`. Run `npm run db:deploy` from `server/` with the Neon connection strings.
- **API:** Vercel project `eventhub-api` from `server/` (Express zero-config, region `fra1` next to the database). Env: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CLIENT_URL`.
- **Client:** Vercel project `eventhub` from `client/`. Env: `VITE_API_URL=https://eventhub-api-three.vercel.app/api`. `client/vercel.json` rewrites every route to `/index.html`, so deep links work.

| | URL |
| --- | --- |
| Client | https://eventhub-one-smoky.vercel.app |
| API | https://eventhub-api-three.vercel.app/api |
