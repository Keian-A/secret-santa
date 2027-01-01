# API reference

All endpoints are under `/api`. All endpoints return JSON. Unless noted, request and response bodies are JSON. Error responses commonly include `{ error: string }` and relevant HTTP status codes.

## Auth

POST `/api/auth/register`

- Body: `{ name: string, email: string, dob: YYYY-MM-DD, password: string }`
- 201 → `{ id, email, name, createdAt }`
- 400/409 → `{ errors?: Record<string,string>, error?: string }`

POST `/api/auth/login`

- Body: `{ email: string, password: string }`
- 200 → `{ id, email, name }`
- 400/401 → `{ error }`

## Account

GET `/api/account?userId=...`

- 200 → user object without `passwordHash`
- 400/404 → `{ error }`

PATCH `/api/account`

- Body: `{ userId: string, name: string }`
- 200 → updated user (without `passwordHash`)
- 400/404 → `{ error }`

## Groups

POST `/api/groups`

- Body: `{ ownerId: string, name: string, budget?: number, revealDate?: ISODate }`
- 201 → `{ id, inviteCode, name, budget?, revealDate? }`
- 400 → `{ error }`

GET `/api/groups?userId=...`

- 200 → `{ groups: { id, name, budget?, revealDate?, inviteCode, ownerId, members: { userId, role }[], createdAt, activated }[] }`
- Matches are never included. Use the assignment endpoint for your own.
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

## Wishlists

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

