# EventHub — Project Spec

EventHub is an event discovery and registration app. Users browse 120 events (concerts, workshops, meetups, etc.) in Kazakhstan cities. They search, filter and sort them, save favorites, register for events (seats are limited), manage their registrations, and see stats on a dashboard.

This file is the single source of truth. Follow it exactly. The original course task is at the bottom. Every requirement there must be met.

## Personal rules

- Do only the minimum the task requires.
- No code comments.
- Keep everything as simple as possible while still meeting every requirement.
- Don't add libraries beyond those listed below unless a requirement can't be met without one.
- TypeScript everywhere, strict mode. No `any`.
- After each phase, run the type check and build, fix all errors, and commit.

## Repo structure

```
/
├── CLAUDE.md
├── README.md
├── server/   Node + Express API
└── client/   React + Vite app (already created from the react-ts template)
```

## Backend (`server/`)

### Stack

- Node 22
- Express 5
- Prisma 6: pin `prisma@6` and `@prisma/client@6`. Don't use Prisma 7.
- PostgreSQL on Neon
- zod for validation
- jsonwebtoken + bcryptjs for auth
- cors
- @faker-js/faker for the seed
- tsx for local dev

### Structure

```
server/
├── prisma/schema.prisma
├── prisma/seed.ts
├── src/index.ts           express app, cors, json, routes, error handler; `export default app`; calls `app.listen` only when `process.env.VERCEL` is not set
├── src/lib/prisma.ts
├── src/lib/jwt.ts
├── src/middleware/auth.ts     requireAuth, sets req.userId
├── src/middleware/error.ts    one error handler, consistent JSON errors
├── src/schemas/*.ts           zod schemas
└── src/routes/auth.ts, events.ts, registrations.ts, favorites.ts, stats.ts
```

### Env

- `DATABASE_URL`: Neon pooled connection string (used at runtime)
- `DIRECT_URL`: Neon direct connection string (used for migrations; `directUrl` in schema.prisma)
- `JWT_SECRET`
- `CLIENT_URL`: allowed CORS origin; also always allow `http://localhost:5173`
- `PORT`: default 3000

Add `server/.env.example`. Never commit `.env`.

### Scripts

- `dev`: `tsx watch src/index.ts`
- `postinstall`: `prisma generate`
- `db:deploy`: `prisma migrate deploy && prisma db seed`
- `typecheck`: `tsc --noEmit`

The seed is idempotent: if events already exist, it does nothing.

### Data model (Prisma)

**User**

- `id` (cuid)
- `email` (unique)
- `passwordHash`
- `name`
- `createdAt`

**Event** (primary entity, 120 seeded)

- `id` (cuid)
- `title`
- `description`
- `category`: one of `concert`, `conference`, `workshop`, `sport`, `theatre`, `festival`, `meetup`, `exhibition`
- `city`: one of `Almaty`, `Astana`, `Shymkent`, `Karaganda`, `Aktobe`, `Atyrau`
- `venue`
- `format`: `offline` or `online`
- `startsAt` (DateTime)
- `price` (Int, KZT, 0 = free)
- `capacity` (Int)
- `seatsTaken` (Int, default 0)
- `imageUrl`: use `https://picsum.photos/seed/<id>/800/450`
- `createdAt`

Seed data:

- Most events are in the future (next 6 months); some are in the past.
- Some events are nearly full and a few are sold out.

**Registration** (secondary entity, full CRUD)

- `id`
- `userId`
- `eventId`
- `tickets` (Int, 1–5)
- `note` (optional)
- `createdAt`
- `updatedAt`
- unique `(userId, eventId)`

**Favorite**

- `id`
- `userId`
- `eventId`
- `createdAt`
- unique `(userId, eventId)`

### API (all under `/api`, JSON)

Errors always look like `{ "error": { "message": string } }`, with status codes 400 (validation), 401, 403, 404, 409 and 500.

**Health**

- `GET /health` → `{ ok: true }`

**Auth**

- `POST /auth/signup` with `{ name, email, password }`
  - Validate: email format; password at least 8 characters with at least one number and one special character.
  - Returns `201 { token, user }`.
  - Returns 409 if the email already exists.
- `POST /auth/login` with `{ email, password }` → `{ token, user }`. Returns 401 on bad credentials.
- `GET /auth/me` (auth) → `{ user }`
- Tokens expire after 7 days. `user` is `{ id, name, email, createdAt }`.

**Events** (public)

- `GET /events` supports these query params:
  - `search`: case-insensitive match on title, description or venue
  - `category`, `city`, `format`
  - `minPrice`, `maxPrice`
  - `available=true`: only events with seats left and in the future
  - `sort`: `startsAt` or `price` (default `startsAt`)
  - `order`: `asc` or `desc` (default `asc`)
  - `page` (default 1), `pageSize` (default 12, max 48)
  - The response is `{ items, total, page, pageSize, totalPages }`.
  - Each item includes `seatsLeft`.
  - All filtering and sorting happens in the database.
- `GET /events/:id` → the event with `seatsLeft`. Returns 404 if not found.

**Registrations** (auth; the user only sees and changes their own; another user's id returns 404)

- `GET /registrations` → the user's registrations with the event included, newest first.
- `POST /registrations` with `{ eventId, tickets, note? }` (the business operation)
  - Runs in one Prisma transaction:
    - The event must exist and must not have started.
    - `seatsLeft >= tickets`, otherwise 409 "Not enough seats".
    - No existing registration for this user and event, otherwise 409.
    - Create the registration and increment `event.seatsTaken` by `tickets`.
  - Returns 201 with the registration plus the updated event.
- `PATCH /registrations/:id` with `{ tickets?, note? }`
  - Runs in a transaction.
  - If `tickets` changes, adjust `seatsTaken` by the difference and check seats.
  - Not allowed if the event has started.
- `DELETE /registrations/:id`
  - Runs in a transaction: delete the registration and decrement `seatsTaken`.

**Favorites** (auth)

- `GET /favorites` → favorites with the event included
- `POST /favorites/:eventId` → 201; idempotent
- `DELETE /favorites/:eventId` → 204

**Stats** (auth)

- `GET /stats` returns:
  - `totalEvents`
  - `upcomingEvents`
  - `myTickets`
  - `mySpent` (tickets × price)
  - `byCategory: [{ category, count }]`
  - `byCity: [{ city, count }]`

## Frontend (`client/`)

### Stack

- React
- React Router (`createBrowserRouter`)
- React Context for global state
- `vite-plugin-pwa`, with `@vite-pwa/assets-generator` for the icons
- Tailwind CSS, using the same version and setup as the design reference project (see "Design reference" below)

No UI kit and no chart library. Draw the bars with Tailwind.

### Env

- `VITE_API_URL`, e.g. `http://localhost:3000/api`

Add `client/.env.example`.

### Structure

```
client/src/
├── main.tsx, router.tsx
├── types/            Event, Registration, Favorite, User, Stats, Paginated<T>, EventQuery
├── constants.ts      categories, cities, formats, sort options, page sizes
├── services/
│   ├── api.ts            fetch wrapper: base URL, Bearer token, JSON, AbortSignal, throws ApiError(status, message)
│   ├── storage.ts        the ONLY place that touches localStorage (token, guest favorites)
│   ├── cache.ts          small in-memory cache (Map key → { data, expires }, TTL 60s) with invalidate(prefix)
│   ├── authService.ts
│   ├── eventsService.ts  uses cache; key = serialized query
│   ├── registrationsService.ts   invalidates the events cache after create/update/delete
│   ├── favoritesService.ts
│   └── statsService.ts
├── context/
│   ├── AuthContext.tsx       user, token, status ('loading' | 'authenticated' | 'guest'), error, login, signup, logout
│   └── FavoritesContext.tsx  favorite ids + toggle; guests → storage.ts, users → API
├── hooks/
│   ├── useDebounce.ts
│   ├── useFetch.ts           generic { data, loading, error, reload }; aborts the previous request; ignores stale responses; refetches only when the key changes
│   ├── useEventsQuery.ts     reads and writes all list params via useSearchParams; resets page to 1 when a filter changes
│   ├── useRegistrations.ts   list + create/update/remove with loading, error and success messages
│   ├── useFavorites.ts       reads FavoritesContext
│   ├── useAuth.ts            reads AuthContext
│   └── useOnlineStatus.ts
├── components/
│   ├── Layout.tsx, Header.tsx (nav, user name, logout, online/offline badge), ProtectedRoute.tsx
│   ├── EventCard.tsx, FavoriteButton.tsx, Pagination.tsx, FiltersPanel.tsx, SearchInput.tsx
│   ├── RegistrationForm.tsx (used for both create and edit), FormField.tsx, Button.tsx
│   └── Loader.tsx, ErrorMessage.tsx (shows OfflinePage content when offline), EmptyState.tsx, StatCard.tsx, BarChart.tsx
├── pages/   one file per page (see routes)
└── styles/index.css   Tailwind entry, theme tokens and a few shared @layer component classes (btn, card, input, badge)
```

Components only render and handle user input. All fetching, caching, localStorage and business logic live in services and hooks.

### Routes

Nested under the shared `Layout`:

- `/` **Home**: a short intro and a link to the events
- `/about` **About**
- `/login` **Login**: redirects back to the page the user came from
- `/signup` **Signup**
  - Fields: name, email, password, confirm password.
  - Validate all the rules on submit and show the error messages.
- `/events` **Events List**
  - Search with 400 ms debounce.
  - 5 filters: category, city, format, price range (min/max), only available.
  - Sort select and order.
  - Page size select (6, 12, 24).
  - Pagination.
  - Everything is synced with the URL.
- `/events/:id` **Event Details**
  - Shows image, title, description, category, city, venue, format, date and time, price, seats left / capacity, and a "Sold out" badge.
  - Favorite button.
  - Registration form for logged-in users (or a login link for guests). After registering, the seats left update on screen.
  - Shows a 404 message for an invalid id.
- `/offline` **Offline**

Protected routes (`ProtectedRoute`, which redirects to `/login`):

- `/dashboard` **Dashboard**
  - 4 stat cards from `/stats`.
  - Bar charts by category and by city. Clicking a bar navigates to `/events?category=…` or `/events?city=…`.
- `/registrations` **Registrations** (secondary entity management)
  - List of my registrations with the event, tickets, and total price.
  - Create happens on Event Details; this page links to `/events`.
  - Edit: tickets, note.
  - Delete: with a confirmation step in the UI.
  - Shows validation, loading, error and success feedback.
- `/profile` **Profile**
  - Account info (name, email, member since).
  - Favorites list with remove.
  - Recent registrations.
- `*` **NotFound**

Lazy load (React.lazy + Suspense with Loader) exactly these 3 pages: Dashboard, Registrations, Profile.

### PWA

`vite-plugin-pwa` with `registerType: 'autoUpdate'`:

- Manifest: name "EventHub", short_name, theme/background colors, `display: 'standalone'`, and icons generated from `public/logo.svg` (192 and 512).
- Workbox precaches the app shell and static assets. `navigateFallback: '/index.html'`.
- Runtime caching:
  - API `GET /events` and `/events/:id`: NetworkFirst, cache `api-events`.
  - picsum images: CacheFirst, cache `images`, max 200 entries.
- Offline behavior:
  - The Header shows an online/offline badge from `useOnlineStatus`.
  - When a request fails while offline and nothing is cached, show the dedicated Offline page (`/offline` route; ErrorMessage renders it too).
  - Previously viewed events and details still load offline.

### Design reference

Copy the visual style from `C:\Users\Daniyar\Desktop\projects\gin-test\frontend`. Read that project first (Tailwind setup and config, global CSS, theme or color tokens, fonts, and a few components) and reuse:

- the color palette, including dark mode if it has one
- fonts, radius, shadows and spacing
- the Tailwind version and config style
- how its buttons, inputs, cards and layout look

Only copy styles and design tokens. Don't copy its code, components or logic.

### UI

- Clean, modern, consistent look.
- Responsive: the events grid is 1, 2 or 3 columns; the header nav wraps on mobile.
- Accessible forms: labels, `aria-invalid`, error text.
- No broken links or dead buttons.

## Deployment (done by Claude Code with CLIs)

Tokens are provided as shell env variables: `VERCEL_TOKEN` and `NEON_API_KEY`. Never write them into files or commits.

- **DB:** Neon, through `npx neonctl` with `NEON_API_KEY`.
  - Create the project `eventhub`.
  - Get the pooled and direct connection strings.
  - Run `npm run db:deploy` from `server/` against Neon.
- **Backend:** Vercel project `eventhub-api`, from `server/`, using Express zero-config. Follow https://vercel.com/docs/frameworks/backend/express.
  - Deploy: `npx vercel --prod --yes --token $VERCEL_TOKEN`.
  - Add the env vars with `vercel env add` for production: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CLIENT_URL`.
- **Frontend:** Vercel project `eventhub`, from `client/`.
  - Env: `VITE_API_URL=https://<eventhub-api domain>/api`.
  - Add `client/vercel.json` that rewrites all routes to `/index.html`.
- **Order:** Neon → API → client → set `CLIENT_URL` on the API to the client domain → redeploy the API.
- **Verify the live URLs with curl:**
  - `/api/health` and `/api/events?page=1` both work.
  - The client loads.
  - Deep links such as `/events/<id>` return 200.
  - The CORS preflight from the client origin is allowed.

## README.md

Include:

- Project description
- Features (mapped to the requirements)
- Tech stack
- Setup for server and client
- Env variable names
- API documentation (endpoints, params, request/response examples, data models)
- Deployment URLs (placeholders)

---

# Original task: React End-Term Project Requirements

Total: 10 points:

- Project implementation: 6 points
- Individual project defense: 4 points

All projects must be developed and defended individually. Group projects and group defenses are not allowed.

## Project Theme and Originality

Choose a theme that supports multiple related data entities, meaningful interactions, and personalized functionality.

Each student must register their project name, description, and planned functionality in a shared project list before development.

Projects must differ in both theme and core functionality. Changing only names, colors, or images does not make a project unique.

Similar projects receive penalties based on their registration order:

- First project: no penalty.
- Second similar project: −1 point.
- Third similar project: −2 points.
- Further duplication may result in a penalty of up to −4 points.

If multiple students develop substantially similar projects, the first student to successfully defend receives priority for full originality points.

Originality penalties are deducted from the implementation score (maximum 6 points).

## Submission — 6 points

### Deployment — Mandatory

- The React application must be publicly deployed and accessible through HTTPS.
- Vercel, GitHub Pages, Firebase Hosting, and similar services are allowed.
- All application features must work on the deployed version, including authentication, routing, API requests, and PWA functionality.
- Localhost-only APIs are prohibited.
- If using your own backend, it must also be deployed.
- The provided Fake API is allowed if extended to meet all data, filtering, CRUD, and functionality requirements.
- The deployed application must work independently of the developer's computer.
- A project without a working deployment cannot receive full implementation points.

### Application Architecture

- Use React Router with nested routes, shared layouts, dynamic routes, and a custom Not Found page.
- Implement lazy loading for at least 3 pages using React.lazy and Suspense.
- Separate pages, reusable components, custom hooks, services, and styles.
- Components must focus on rendering and user interaction.
- API requests, data transformations, caching, persistence, and business logic must be extracted into services or custom hooks.
- Direct localStorage access inside UI components is prohibited.
- Each page must have its own component and file.

Required pages:

- Home
- About
- Login
- Signup
- Items List
- Item Details
- Dashboard
- Secondary Entity Management
- Profile / Favorites / Purchases
- Not Found (404)

At least one page must be accessible only to authenticated users.

### API and Data Requirements

Your application must use at least 3 related API resources/endpoints supporting a meaningful workflow.

**Primary Entity — Items.** At least 100 initial records.

- List endpoint with server/API-level search, at least 5 filters, sorting, and pagination.
- Search, filters, sorting, page number, and page size must be supported through query parameters.
- Details endpoint for fetching a single item by ID.
- Item details page must display at least 7 meaningful fields.
- List and details must be fetched separately.

**Secondary Entity — Full CRUD**

- A second related entity with Create, Read, Update, and Delete operations.
- Changes must persist after page reload.
- Include validation, loading, error, and success feedback.

**Third Resource — Custom Business Feature**

- Implement a meaningful operation connecting the primary and secondary entities.
- Examples: assign robots to missions and simulate outcomes; book a room and manage reservations; purchase products and update orders; enroll students in courses and track progress, etc.
- The operation must change application data and produce a visible result.
- A simple favorite toggle, counter, or static form does not qualify as the custom business feature.

### API Rules

- Use an external API, deployed custom backend, or extended provided Fake API.
- Fake API operations must return Promises, simulate asynchronous requests, and support the required query parameters.
- Do not replace API operations with hardcoded arrays or client-side filtering of an already fetched page.
- Use separate service modules with documented data models or schemas.
- Handle loading, errors, empty results, and invalid IDs.
- Prevent stale responses from overwriting newer results.

### Search, Filtering, and Pagination

- Search input with debounce.
- At least 5 functional filters.
- Sorting by at least 2 fields.
- Pagination with configurable page size.
- Synchronize search, filters, sorting, and pagination with URL query parameters using useSearchParams.
- Preserve search settings after refresh and browser navigation.
- Avoid duplicate requests for unchanged search values.
- Correctly handle rapid requests and out-of-order responses.

### Authentication and Protected Routes

- Firebase Authentication or a deployed custom backend using JWT authentication is required.
- Signup with email validation, password confirmation, and password complexity rules: at least 8 characters, one number, and one special character.
- Login and logout.
- Persistent authentication session.
- Reactive authentication state managed through Context or global state.
- Protected routes redirect unauthenticated users to Login.
- Authentication loading and error states must be handled.
- Display authenticated user information in the application.

Custom JWT authentication must use a deployed backend with server-side token validation. A protected React route alone does not secure backend data.

### Personalized Features and Profile

Implement a dedicated authenticated profile page and at least one personalized feature.
Examples: favorites, bookmarks, cart, purchase history, saved missions, reservations, etc.

Requirements:

- Guests may store temporary preferences locally.
- Authenticated users must have user-specific persistent data.
- User data must remain available after logout and subsequent login.
- Users must not access another user's private data.
- Provide an interface to view, add, update, or remove personalized records where appropriate.
- Profile page must display basic account information and relevant personal activity.

For Firebase projects, Firestore may be used for persistent user data. For custom backends, use authenticated database endpoints.

### State Management and Custom Hooks

- Use React Context or an approved state management library such as Redux Toolkit, Zustand, MobX, or Jotai.
- Separate global application state from local UI state.
- Manage authentication and shared personalized state consistently.
- Implement at least 3 meaningful custom hooks, including:
  - A debounce hook.
  - A data-fetching hook with loading/error/data states.
  - A business-logic hook for favorites, missions, profile, or another feature.
- Demonstrate correct use of useState, useEffect, useMemo, and useCallback where appropriate.
- Avoid unnecessary duplicated state and redundant API requests.

### PWA and Offline Support — Mandatory

The application must be installable and provide meaningful offline behavior.

- Valid web app manifest with name, icons, and display settings.
- Registered and active Service Worker.
- Cached application shell and essential static assets.
- At least one implemented data caching strategy, such as network-first or cache-first.
- Dedicated offline page displayed when required network resources are unavailable.
- Offline/online status indicator.
- Previously cached content should remain accessible offline where appropriate.
- Test installation, offline navigation, and reconnection on the deployed application.

A manifest alone does not qualify as a working PWA.

### UI and Application Quality

- Responsive design for desktop and mobile.
- Consistent navigation and styling.
- Reusable forms, cards, loading indicators, and error components.
- Meaningful validation and user feedback.
- Dashboard with at least 4 calculated statistics and 2 data breakdowns based on actual application data.
- Dashboard must include interactive filtering or navigation to relevant records.
- No broken routes, unhandled errors, or nonfunctional controls.

### Grading Criteria (6 Points)

- Deployment & Routing — Public deployment, nested routes, lazy loading, protected navigation, 404 page — 0.5
- Project Architecture — Clean folder structure, separation of services, hooks, components and business logic — 0.5
- API & Data Models — 3+ related resources, 100+ items, 7+ details, loading/error states — 0.5
- Search & Filtering — API search, 5+ filters, sorting, pagination, debounce, URL parameters — 0.5
- CRUD & Business Logic — Full CRUD and meaningful custom operation connecting entities — 0.5
- Authentication — Signup/login/logout, protected routes, profile, persistent personalized data — 1
- State Management — Global state, 3+ meaningful custom hooks — 1
- PWA & Offline Support — Installable PWA, Service Worker, caching, dedicated offline page — 0.5
- UI/UX & Dashboard — Clean, aesthetically pleasing, consistent and responsive design, intuitive navigation, accessible forms, validation, feedback, functional dashboard — 1
- TOTAL — 6

## Project Defense — 4 Points

Each student must independently demonstrate the deployed application and explain their implementation.

During defense, you must:

- Demonstrate the complete application workflow, including authentication, CRUD, search, personalized features, and the custom business operation.
- Explain project architecture, routing, service separation, custom hooks, and state management.
- Demonstrate caching, cache invalidation, PWA installation, and offline behavior.
- Complete a live coding task or answer technical questions covering React, JavaScript, asynchronous operations, authentication, and application architecture.

Skipping the defense limits the maximum score to 6 points. No bonus points are awarded without an individual defense.

## Submit

1. Publicly deployed application URL.
2. GitHub repository URL.
   - README with project description, setup instructions, environment variable names, API documentation, and implemented features.
