# Moving Clerk and Supabase off the original owner

The prototype depends on two outside services. Both are still owned by the
person who set the project up, so both have to move before that account goes.

| Service | What it does | If it goes away |
| --- | --- | --- |
| Clerk | Sign in. Nothing else | Nobody can open the prototype at all |
| Supabase | Stores the comments people leave on screens | The Comment tool hides itself, the rest still works |

The graceful degradation is deliberate, see `COMMENTS_ENABLED` in
`src/comments/api.ts`. Clerk has no such fallback.

## Target setup

**One Clerk application, shared by every copy of the prototype.** Clerk sees a
single domain, because the Pages sites sit on one host and differ only by path.
`AuthGate.tsx` builds its redirect URL from `BASE_URL` at runtime, so one app
serves every copy without extra configuration.

**One Supabase project per copy.** The `comments` table has no column saying
which deployment a row came from, and `listComments` filters only on `screen`,
a route like `#/helpdesk/tickets`. Two copies pointed at one project would show
each other's feedback on identically named screens.

## Order of work

### 1. Export the existing comments first

They live in the original owner's Supabase project and are lost with it. In that
project's SQL editor, export both tables and keep the CSVs somewhere durable:

```sql
select * from public.comments order by created_at;
select * from public.comment_replies order by created_at;
```

Do this before anything else, while access still exists.

### 2. Create the Clerk application

Create one application. The sign-in methods should match what people already
use, which today is Google plus email and password.

Allowed origins need the Pages host. Note that every copy shares it, so one
entry covers them all.

### 3. Create one Supabase project per repo

For each project, run `supabase/migrations/0001_comments.sql`. It is
self contained: tables, indexes, grants, row level security policies and the two
functions.

**Change `is_designer()` before running it.** The committed version hardcodes
the original owner's email address as the only person who may resolve comments:

```sql
create function public.is_designer() returns boolean
  language sql stable set search_path = ''
  as $$ select lower(coalesce(auth.jwt()->>'email', '')) = 'someone@example.com' $$;
```

Run it unchanged and you inherit an app where you cannot resolve your own
comments. Three ways to handle it:

- Put your own email in, simplest, but this repo is public so the address
  becomes public with it
- Compare against a Clerk user id instead of an email, which is opaque and
  reveals nothing
- Move the list into a small table the function reads, so no identity sits in
  version control at all

### 4. Connect Clerk to Supabase

The client is created with the `accessToken` option:

```ts
createClient(url, key, { accessToken: () => getToken() })
```

That is Supabase's third party auth integration, **not** the older JWT template
approach. In each Supabase project, register Clerk as a third party auth
provider. Miss this and every query fails as anonymous, which the row level
security policies reject, so comments appear broken while sign in still works.

The schema reads `auth.jwt()->>'sub'`, `'email'` and `'name'` as column
defaults, so the Clerk token must carry an email and ideally a name.

### 5. Import the old comments

Into the product project only. The experiment starts empty.

### 6. Set the secrets per repo

Each repo needs its own three values. From a checkout with a populated
`.env.local`:

```bash
for k in VITE_CLERK_PUBLISHABLE_KEY VITE_SUPABASE_URL VITE_SUPABASE_PUBLISHABLE_KEY; do
  gh secret set "$k" --repo <owner>/<repo> --body "$(grep "^$k=" .env.local | cut -d= -f2-)"
done
```

The Clerk key is the same in both repos. The two Supabase values differ.

Update each local `.env.local` too, or dev stops matching production.

### 7. Redeploy and check

Trigger `deploy-pages.yml` on each repo, then confirm:

- The site renders rather than showing the missing key message
- Sign in works
- A comment can be posted, and shows up on the right screen
- A comment can be resolved, which proves `is_designer()` matches you
- The other copy does **not** show that comment

## Notes

- A missing or empty `VITE_CLERK_PUBLISHABLE_KEY` replaces the whole app with a
  one line message, so a failed secret looks like a broken site.
- Supabase values missing is quieter: the build passes, the site loads, and only
  the Comment tool disappears.
- Nothing here needs a code change, except the `is_designer()` decision.
