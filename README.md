# YOOKOSO

A personal anime tracker: keep a list of titles with a status (watching, scheduled, postponed, abandoned, completed), favourites, a rating, watched episodes and notes. Titles are looked up in [AniList](https://anilist.co).

## Stack

- [Next.js](https://nextjs.org) (App Router)
- [Convex](https://convex.dev): database and server functions, in `convex/`
- [Clerk](https://clerk.com): authentication
- shadcn/ui on Radix, Tailwind CSS
- [Biome](https://biomejs.dev) through [Ultracite](https://www.ultracite.ai) for lint and format

The code in `src/` follows Feature-Sliced Design: `app`, `widgets`, `features`, `entities`, `shared`.

## Getting started

1. Install dependencies: `npm ci`.
2. Copy `.env.example` to `.env.local` and fill it in.
3. In the Convex dashboard, set `NEXT_PUBLIC_CLERK_FRONTEND_API_URL` to your Clerk Frontend API URL, and create a JWT template named `convex` in Clerk.
4. Start Convex in one terminal: `npm run convex`.
5. Start Next.js in another: `npm run dev`, then open http://localhost:3000.

## Scripts

| Script                  | What it does                             |
| ----------------------- | ---------------------------------------- |
| `npm run dev`           | Next.js dev server                       |
| `npm run build`         | Production build                         |
| `npm run convex`        | Convex dev deployment, watches `convex/` |
| `npm run convex:deploy` | Deploy Convex functions to production    |
| `npm run lint:check`    | Lint and format check                    |
| `npm run lint:fix`      | Fix lint and format issues               |

## Shortcuts

- `Ctrl+K`: search your list
- `Ctrl+D`: add a title

## Pending data migration

The list data model changed: a status is now only `scheduled`, `watching`, `postponed`, `abandoned` or `completed` (`all` and `favorite` are tabs, not statuses), and `episodesCount` is split into `totalEpisodes` and `watchedEpisodes`. The schema still accepts the old shape so it can deploy over existing data.

1. Deploy the functions, then run the migration once per deployment:
   `npx convex run migrations:normalizeLists` (dev) and `npx convex run migrations:normalizeLists --prod`.
2. Then remove the legacy fields: `LEGACY_STATUSES` and `episodesCount` in `convex/validators/list_item.ts`, `friends` in `convex/schema.ts`, and `convex/migrations.ts`.
