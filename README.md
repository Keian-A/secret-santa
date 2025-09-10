# Secret Santa

Plan effortless gift exchanges with groups, invite codes, and per‑group wishlists. This app lets you create groups, invite members via link or code, set budgets and reveal dates, activate a Secret Santa draw, and manage personal wishlists with product links. It ships with a simple file‑based backend for easy local development.

Live features focus on simplicity and local use. Authentication is lightweight and handled on the client using localStorage for demo purposes.

## Features

- Create private groups with name, budget, and reveal date
- Share invite codes and links to let others join
- Per‑group wishlists with titles, links, and notes
- Owner‑only activation to fairly assign gift recipients
- View your assignment and your recipient’s wishlist
- Basic account management (register, login, update name)

## Tech Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- File‑based storage in `.data/*.json` (no external DB)

## Project Structure

```
src/
  app/
    api/                # JSON APIs (auth, groups, wishlist)
    groups/             # UI for creating/joining/managing groups
    join/               # Join via invite link (code)
    login/, signup/     # Auth pages
  components/           # Header, ThemeProvider, etc.
  lib/                  # Storage helpers and auth utils
.data/                  # Local JSON storage (users, groups, wishlists)
```

## Getting Started

Prerequisites:

- Node.js 18+ (Node 20 recommended)

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

No environment variables are required. Data is stored locally in `.data/` next to the project root.

## Data Storage

This project uses simple JSON files for storage. These are great for local development and demos, but not suitable for production without additional hardening.

- `.data/users.json` — Users and group memberships
- `.data/groups.json` — Groups, members, invite codes, and assignments
- `.data/wishlists.json` — Wishlist items per user per group

Notes:

- Files are created automatically when you first write to them.
- Some basic defensive handling exists for invalid JSON, but production systems should use a real database and proper migrations.

## Auth Model

For simplicity, “sessions” are client‑side only using `localStorage` under the key `ss_session`.

- Register: creates a user with a hashed password.
- Login: verifies credentials and returns minimal user info.
- The client persists `{ id, email }` in `localStorage` and reuses `id` for subsequent requests.

This is not secure for production. Use server‑side sessions or JWTs with secure cookies for any real deployment.

## API Reference

All endpoints return JSON. Unless noted, request and response bodies are JSON. Error responses commonly include `{ error: string }` and relevant HTTP status codes.

### Auth

POST `/api/auth/register`

- Body: `{ name: string, email: string, dob: YYYY-MM-DD, password: string }`
- 201 → `{ id, email, name, createdAt }`
- 400/409 → `{ errors?: Record<string,string>, error?: string }`

POST `/api/auth/login`

- Body: `{ email: string, password: string }`
- 200 → `{ id, email, name }`
- 400/401 → `{ error }`

### Account

GET `/api/account?userId=...`

- 200 → user object without `passwordHash`
- 400/404 → `{ error }`

PATCH `/api/account`

- Body: `{ userId: string, name: string }`
- 200 → updated user (without `passwordHash`)
- 400/404 → `{ error }`

### Groups

POST `/api/groups`

- Body: `{ ownerId: string, name: string, budget?: number, revealDate?: ISODate }`
- 201 → `{ id, inviteCode, name, budget?, revealDate? }`
- 400 → `{ error }`

GET `/api/groups?userId=...`

- 200 → `{ groups: Group[] }` where each `Group` includes membership info for the requester.
- 400 → `{ error }`

POST `/api/groups/join`

- Body: `{ userId: string, code: string }`
- 200 → `{ id, name, inviteCode }`
- 403 (closed) / 404 (invalid code) / 409 (already a member)

GET `/api/groups/[id]`

- 200 → `{ id, name, budget?, revealDate?, inviteCode, ownerId, membersCount, activated }`
- 404 → `{ error }`

PATCH `/api/groups/[id]`

- Body: `{ userId: string, budget?: number|null, revealDate?: string|null }` (owner only)
- 200 → `{ id, budget?, revealDate? }`
- 400/403/404 → `{ error }`

DELETE `/api/groups/[id]?userId=...`

- Owner only. Removes the group and cleans up user references.
- 200 → `{ ok: true }`
- 400/403/404 → `{ error }`

GET `/api/groups/[id]/members`

- 200 → `{ members: { userId, role, name, email? }[] }`
- 404 → `{ error }`

POST `/api/groups/[id]/activate`

- Body: `{ userId: string }` (owner only)
- Performs a fair circular assignment among current members, then closes the group to new members.
- 200 → `{ ok: true, activated: true }`
- 400/403/404 → `{ error }`

GET `/api/groups/[id]/assignment?userId=...`

- 200 → `{ assigned: { id, name, email? } | null }`
- 400/403/404 → `{ error }`

### Wishlists

GET `/api/wishlist?userId=...&groupId=...`

- 200 → `{ items: { id, userId, groupId, title, url?, notes?, createdAt }[] }`
- 400 → `{ error }`

POST `/api/wishlist`

- Body: `{ userId: string, groupId: string, title: string, url?: string, notes?: string }`
- 201 → created item
- 400 → `{ error }`

DELETE `/api/wishlist/[id]?userId=...&groupId=...`

- 200 → `{ ok: true }`
- 400/404 → `{ error }`

## Frontend Pages

- `/` — Landing page with feature overview
- `/signup` — Create an account
- `/login` — Log in; client stores a lightweight session
- `/groups` — Create groups and view created group details + invite info
- `/groups/mine` — Groups you created or joined; delete if owner
- `/groups/[id]` — Group details, owner can edit budget/reveal; see members, activate draw; manage wishlist and see assigned recipient’s wishlist
- `/join/[code]` — Join flow via invite code link; prompts login if needed

## Development Notes

- Storage is synchronous at request boundaries using Node’s filesystem; concurrent writes are not guarded beyond basic overwrite semantics.
- Invite codes are 8‑char alphanumerics; group IDs and item IDs are random base‑36 strings.
- After activation, joining is blocked and assignments are fixed.

## Production Considerations

- Replace file storage with a proper database (e.g., Postgres/SQLite) and add migrations.
- Use server‑side sessions or JWTs with secure cookies. Do not rely on `localStorage` for auth.
- Add input rate limiting, auditing, and comprehensive validation.
- Consider email notifications for invites and assignment reveal.

## Build & Deploy

Build and run:

```bash
npm run build
npm start
```

Ensure the deployment environment has persistent write access to the `.data/` directory if you keep file storage. Otherwise, configure a database and replace the storage helpers in `src/lib/*/storage.ts`.

## License

This project is licensed under the MIT License. See `LICENSE` for details.
