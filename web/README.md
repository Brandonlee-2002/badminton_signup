# Badminton Signup (Next.js + TypeScript)

Shareable signup pages for badminton sessions, with a player limit, an automatic
waitlist and an organizer dashboard. This is a rewrite of the Flask app in the
parent folder.

**Built with:** Next.js (App Router), React, TypeScript, SQLite/libSQL, Vitest

## Run it

```bash
cd web
npm install
cp .env.example .env.local   # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm run dev
```

Open <http://localhost:3000> and select **Organizer** to create a session.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit and database tests |
| `npm run lint` | Checks code style |
| `npm run typecheck` | Checks types |
| `npm run build` | Makes a production build |

## How it works

Follow one signup through the code:

1. `app/j/[code]/page.tsx` is a **Server Component**. It reads the session and
   its players from the database and sends finished HTML to the browser.
2. `components/signup-form.tsx` is a **Client Component**, because it shows
   errors and a "Signing up…" state without reloading the page.
3. Submitting the form calls `signUp` in `app/actions/signup.ts`, a **Server
   Action**. It checks the input on the server.
4. `addPlayer` in `lib/signups.ts` saves the player in one SQL statement.
5. The action saves a private token in a cookie, then `revalidatePath` refreshes
   the page with the new lineup.

| Folder | Contents |
| --- | --- |
| `app/` | Pages, the calendar download, and Server Actions |
| `components/` | Forms and other shared interface pieces |
| `lib/` | Database queries, validation, login and formatting |
| `tests/` | Tests for the code in `lib/` |

## Design decisions

- **Signing up is a single SQL statement.** If checking for space and adding the
  player were separate steps, two people could both take the last spot. A test
  sends 20 signups at once to check this.
- **Players don't need accounts.** Each signup gets a random token in an
  `httpOnly` cookie. The database stores only its hash, so a leaked database
  can't be used to change signups.
- **Every organizer action checks the login again.** Server Actions can be
  called directly, so hiding the page isn't enough.
- **libSQL instead of a local SQLite file.** It uses the same SQL, works with a
  plain file during development, and can connect to a hosted Turso database,
  which serverless hosts such as Vercel need.

## Differences from the Flask app

- Raising a session's player limit moves people off the waitlist.
- If the limit is lowered below the number of confirmed players, nobody is
  promoted until there is an open spot again.
- There is no default organizer password. Sign-in fails until one is set.
- The dashboard links to the edit page.
- Sessions have a name but no group name. The database keeps the old `group_name`
  column so that existing databases still work.

## Deploy to Vercel

1. Create a [Turso](https://turso.tech) database. To keep existing sessions,
   create it from a copy of the Flask app's `badminton.sqlite3`.
2. Import this repository in Vercel and set **Root Directory** to `web`.
3. Add the four variables from `.env.example`, then deploy.

Existing signups carry over with the database. Players who signed up on the
Flask app can't edit or cancel those signups here, because the private token is
in a cookie on the old site. The organizer can remove them.

## Known limits

There is no rate limiting, and all organizers share one password.

## AI usage

This rewrite was developed with AI assistance (Claude Code).
