# EventHub — How to build it

## 0. Setup (you, ~10 min)

1. Create an empty GitHub repo `eventhub`, clone it, and put `CLAUDE.md` in the root.
2. Create the client:
   ```bash
   npm create vite@latest client -- --template react-ts
   cd client && npm install && cd ..
   ```
3. Get two tokens:
   - **Vercel:** vercel.com → Account Settings → Tokens → create one (expiration: 30 days).
   - **Neon:** sign up at neon.tech → Account settings → API keys → create one.
4. Export them in the terminal where you start Claude Code. Don't put them in any file in the repo.
   ```bash
   export VERCEL_TOKEN=...
   export NEON_API_KEY=...
   claude
   ```
5. Commit and push. Claude Code reads `CLAUDE.md` automatically.

Run each phase below as a separate prompt. Run `/clear` between phases. Test the app yourself before moving on.

## Phase 1 — Database + backend

```
Implement Phase 1. Using npx neonctl with $NEON_API_KEY, use the Neon project "eventhub" (create it if it doesn't exist) and write server/.env (pooled DATABASE_URL, DIRECT_URL, a random JWT_SECRET, CLIENT_URL=http://localhost:5173, PORT=3000). Then implement the whole backend in server/ exactly as described in CLAUDE.md (schema, migration, idempotent seed with 120 events, all routes, auth, validation, transactions for registrations, error handling, .env.example). Run db:deploy, start the server, and test every endpoint with curl: signup/login/me, events with search + all filters + sort + pagination, event by id + invalid id, registration create/update/delete with seat changes and the "not enough seats" case, another user's registration returning 404, favorites, stats. Fix everything, run typecheck, then commit.
```

## Phase 2 — Frontend foundation

```
Implement Phase 2 of CLAUDE.md in client/: remove the Vite demo content; add types, constants, services (api, storage, cache, auth, events, favorites), AuthContext, FavoritesContext, the hooks (useDebounce, useFetch, useEventsQuery, useAuth, useFavorites, useOnlineStatus), the router with Layout, ProtectedRoute, lazy pages and NotFound, Tailwind with the palette and styles copied from the design reference project in CLAUDE.md, and these pages: Home, About, Login, Signup, Events List, Event Details (without the registration form yet). Create client/.env with VITE_API_URL=http://localhost:3000/api. Check that rapid typing and fast filter changes never show stale results and don't send duplicate requests. Run typecheck and build, then commit.
```

## Phase 3 — Business feature, CRUD, profile, dashboard

```
Implement Phase 3 of CLAUDE.md: registrationsService, statsService, useRegistrations, RegistrationForm, the registration flow on Event Details (seats left update on screen, sold-out state, cache invalidation), the Registrations page (list/edit/delete with validation, loading, error and success feedback), Profile, and Dashboard (stat cards, clickable category/city bars that navigate to the filtered events list). Run typecheck and build, then commit.
```

## Phase 4 — PWA, polish, README

```
Implement Phase 4 of CLAUDE.md: the PWA (manifest, icons generated from public/logo.svg, service worker, precache, runtime caching for events API and images, Offline page, online/offline badge), responsive polish, client/vercel.json, and the README. Run `npm run build && npm run preview` and verify that the service worker registers and that previously viewed events load offline. Commit.
```

## Phase 5 — Deploy

```
Deploy everything as described in the "Deployment" section of CLAUDE.md, using $VERCEL_TOKEN. Deploy the API first, then the client, then set CLIENT_URL on the API and redeploy it. Verify the live URLs with curl as listed there. Put the final URLs in README.md, commit, push, and give me both URLs.
```

## Phase 6 — Final requirements check

```
Go through EVERY requirement in the "Original task" section of CLAUDE.md one by one. For each one, find where it is implemented and confirm it works on the deployed app. Fix anything missing or broken and redeploy if needed. Then give me a short checklist: requirement → file(s), so I can use it during my defense. Commit and push.
```

## 7. Manual checks (you, ~5 min)

On the deployed site, check that:

- Signup and login work.
- Registering for an event reduces the seats left.
- You can install the site as an app.
- In airplane mode, events you've already viewed still load, and the offline page and badge show.

## After the course

Delete both tokens (Vercel → Tokens, Neon → API keys).
