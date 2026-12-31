# Accounts

Visitors can log in with Google and have the same Wanderbook on several devices. Nobody has to: without an account everything works as before, and the browser remembers.

The site stays on GitHub Pages. The browser talks straight to [Supabase](https://supabase.com), which has the logins and one table. We have no server and no passwords.

| | |
|---|---|
| `src/core/server.json` | Address and public key of the Supabase project. Empty means no logging in, and nothing about it in the book. |
| `src/core/account.ts` | Logging in and out, and when to save |
| `src/core/sync.ts` | Puts the copy in the browser and the one in the account together |
| `src/ui/account.ts` | What it says on the title page |
| `supabase/migrations` | The database. A change is a new file there (`npx supabase migration new <name>`), never an edit of an old one |
| `public/privacy.html` | What we store. Change it when that changes |
| `.github/workflows/awake.yml` | Stops the free project from being paused |

## How two copies become one

- A find is in the book if either copy has it, with the earliest day. **It is never removed because it is missing from one of them**, since browsers throw cookies away. Only "Start again" removes finds. It counts up `round`: everything in the account from an earlier round goes, and so does what the other devices had already saved there.
- What "Start again" takes away is laid in `before`, in the browser and in the account, and can be brought back on every device for 90 days. **A find that either copy has always ends up in `found` or in `before`**; a test tries that with random books.
- Bookmarks and seen shows can also be taken away. The browser remembers what both agreed on last time (`wb_sync`), so what is gone since then was removed on purpose.
- Each save says which version it builds on. If another device was first, it reads again and puts the two together again.
- Logging out saves first and then empties the browser, so that the next person at the computer does not get your finds. It asks the account whether everything is there first, and refuses if not.
- When somebody else logs in, the finds of the last one are added to theirs or put aside (`wb_aside`) until the last one is back. They are never thrown away.

## Setting it up

Once, by the owner. It takes a Supabase and a Google account, and no payment card.

1. **Supabase:** make a project at [supabase.com/dashboard](https://supabase.com/dashboard). Ours is in Ireland (`eu-west-1`). It cannot be changed later. Nothing here needs the database password, but keep it in a password manager.
2. **Table:** `npx supabase login`, `npx supabase link --project-ref <ref>`, then `npx supabase db push --remote --dry-run` to see what will happen, and `npx supabase db push --remote` to do it.
3. **Google:** at [console.cloud.google.com](https://console.cloud.google.com/auth/overview) make a project and fill in the Google Auth Platform pages.
   - Audience: External. Branding: Wanderbook, with `https://kart.sandraogbenjamin.no/` and `https://kart.sandraogbenjamin.no/privacy.html`.
   - Data access: only `openid`, `userinfo.email` and `userinfo.profile`.
   - Clients: a new one of the type Web application. Authorized redirect URI: the callback URL that Supabase shows under Authentication → Sign In / Providers → Google.
   - Audience again: Publish app, so that it is not only for test users.
4. **Google in Supabase:** paste the client ID and secret on that same page, and turn Google on. Turn Email off. **The secret goes only there**, never in this repository.
5. **Addresses:** under Authentication → URL Configuration, the Site URL is `https://kart.sandraogbenjamin.no/`. Add that one and `http://localhost:5173/` to the Redirect URLs.
6. **server.json:** the project's URL and its *publishable* key (`sb_publishable_…`). That key is made to be public. Never the secret one.

To try another project without changing the file: `VITE_SUPABASE_URL=… VITE_SUPABASE_KEY=… npm run dev`.

## Good to know

- Google's page says that you continue to `<project>.supabase.co`. An address of our own there costs money at Supabase.
- The free plan has no backups. Everybody's browser has a copy too.
- GitHub stops scheduled workflows in a public repository after 60 days without activity in it. Then `awake.yml` has to be turned on again.
