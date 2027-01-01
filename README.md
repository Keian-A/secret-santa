# Secret Santa

A full-stack web app for running a gift exchange: create a group, share an invite link, build wishlists, and draw names.

I built it for my family, and 12 of us used it to run our Secret Santa for a year.

![Home page](docs/screenshots/home.png)

## What it does

- **Groups:** create a group with an optional budget and reveal date, then invite people by code or link.
- **Wishlists:** each member keeps a wishlist per group, with links and notes.
- **The draw:** the group owner draws names once everyone has joined. Nobody can draw themselves, and the group closes to new members.
- **Your match:** each person sees who they are buying for, along with that person's wishlist.
- **Accounts:** sign up, log in, change your name, and pick a light, dark or gray theme.

| Managing a group | Seeing your match |
| --- | --- |
| ![Group page with an invite code and six members](docs/screenshots/group.png) | ![A match and their wishlist](docs/screenshots/match.png) |

The people in these screenshots are made up.

## How it works

- **Front end and API:** Next.js 15 (App Router), React 19 and TypeScript, styled with Tailwind CSS 4.
- **The draw:** members are shuffled (Fisher–Yates) and each person gives to the next one in the circle, so everyone gives and receives exactly once. See [`activate/route.ts`](src/app/api/groups/%5Bid%5D/activate/route.ts).
- **Passwords:** salted and hashed with scrypt.
- **Storage:** JSON files in `.data/`, which is created on first use and ignored by git. There is no database to set up.

```
src/app/         pages
src/app/api/     JSON API (see docs/api.md)
src/components/  header and theme
src/lib/         storage and password helpers
```

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. For a production build, run `npm run build` and then `npm start`.

## Known limits

This was built for a small group of people who trust each other, not for the open internet.

- The API trusts the user ID sent by the browser. A public version would need server-side sessions.
- Two people saving at the same moment can overwrite each other, because storage is plain files. A database would fix that.
- The reveal date is shown to members but does not hide matches until that day.

## License

MIT. See [LICENSE](LICENSE).
