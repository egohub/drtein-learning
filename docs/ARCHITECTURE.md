# Architecture

## Layout

```
apps/student        Public site and student portal
apps/admin          Admin dashboard
packages/data       Supabase client, loading and sign-in, shared by both apps; `src/content` holds the starting catalogue
packages/ui         Design system: tokens, base styles, shared components
packages/i18n       Language provider: text lookup, bilingual content, digits and prices
supabase            Tables, access rules, server functions, starting data and their tests
```

Student and admin are separate apps in one repository, so admin code never ships in the student bundle while both use the same design system. They are published on one address, so one sign-in serves both. To give the admin app its own host, build it with `ADMIN_BASE_PATH=/`; links back to the student site and in emails (`page()` in `packages/data/src/account.js`) then need that site's address.

## Decisions

| Decision | Reason |
| --- | --- |
| Bootstrap 5 CSS, restyled through CSS variables | Grid, buttons and forms without a Sass build |
| Native `<dialog>` and `<details>` | Focus handling and keyboard support come from the browser, so Bootstrap's JavaScript isn't needed |
| Own small i18n provider | Two languages and simple placeholders don't justify a library |
| Burmese gets its own type sizes and line heights | Its stacked marks collide at Latin leading |
| White and black themes switch through purpose-named tokens (`--dt-bg`, `--dt-heading`, `--dt-accent`) | Components never name a raw colour for backgrounds or text, so a new screen works in both. White is the default |
| Fonts are bundled | No request to a third party, and phones without a Burmese font still render correctly |

## Data

The database is Supabase. The page talks to it directly with a publishable key, so **every rule lives in the database**; checks in the page only save the person a round trip.

| File in `supabase/` | Holds |
| --- | --- |
| `migrations/…_tables.sql` | Tables and the constraints that must never break, such as one approval for each transfer |
| `migrations/…_access.sql` | Who may read and write each table (row level security), and the private bucket for receipts |
| `migrations/…_functions.sql` | Everything a student or an approval changes. Each function checks the caller itself. An error's message is the key of the text the page shows |
| `seed.sql` | The starting catalogue, made from `packages/data/src/content` by `node scripts/make-seed.mjs` |
| `tests/` | The rules, tried as a visitor, two students and each staff role |
| `config.toml` | Sign-in settings. `supabase config push` sends them to the hosted project |

Pages change data only through `src/services`. `packages/data` loads rows into small stores (`useCatalog`, `useStudent`, and `useAdmin` in the admin app) and pages read those. Staff can read other people's rows, so the student site always asks for the signed-in person's rows by id. Interface text lives in `src/locales`; course and exam content carries `{ my, en }` fields.

Change the schema with a new migration; never edit one that has been pushed. The security adviser warns that signed-in users can call our `security definer` functions. That is the design: they are the only way in, and each one checks who is calling.

## Student portal

Screens are in `src/portal`. The database owns these rules:

| Area | Rule |
| --- | --- |
| Orders | `awaiting → checking → approved`, or `rejected` and back to `checking` with a new receipt. One open order per course and one for a subscription, whose plan can change until a receipt is sent; no order for a course already owned, a transaction number is used once, and a decision applies only while the order is being checked |
| Prices | Copied to the order from the course on the server, never sent by the browser |
| Receipts | Private storage, readable by the student and payment staff only. The page shrinks the photo to a JPEG first, which also removes its location |
| Exams | Questions are drawn, timed and graded on the server, and answers are sent only after the exam is handed in. The countdown starts from the seconds the server says are left, because a phone's clock can be wrong. Answers wait in the page until the server has them |
| Certificates | Issued once per course, when every lesson is complete and the exam is passed. The student's name is copied at that moment. `/verify` shows only the name, course, date and whether it was cancelled |
| Progress | Sent every five seconds while playing. The server ignores jumps faster than `private.settings.max_watch_speed` allows. A finished lesson stays finished |

## Admin app

`src/pages.js` lists every page with its menu group and the permission it needs. The menu and the page guard use it. The database checks the role again on every read and write.

- `components/ListPage.jsx` and `components/RecordForm.jsx` draw the lists and forms from column and field definitions, so a new kind of record needs little code.
- `services/adminStore.js` holds the staff, permissions and activity log; `services/peopleService.js` loads students, orders, results and certificates. The whole lists are loaded at once, which suits a few thousand students; after that, the lists need to page on the server.
- Staff are ordinary accounts with a row in `staff`. An owner adds them by the email they registered with. The first owner is added with SQL.

| Area | Rule |
| --- | --- |
| Payments | A decision applies only to an order being checked, in one transaction. A transaction number can be approved once. A coupon counts as used while its order is being checked or approved |
| Activity log | Written by the server for every change, and never editable |
| Courses, questions | Hidden or retired, never deleted, because orders and results point to them. A question's type is fixed once saved |
| Certificates | Cancelled, never deleted, so a check can say so |
| Staff | At least one active owner. Permissions belong to roles; the owner always has all of them |

A subscription is ordered like a course (`/learn/subscribe`): an order names a course or a plan, never both. Approving it adds a month or a year after the time that's left; nothing renews by itself. It is on sale only when prices are set and at least one subscription course is open. Coupons are for courses only. Staff can also add time on the student's page.

## Accounts

`packages/data/src/account.js` wraps Supabase Auth: email and password, a confirmation email, and a reset link that opens `/reset-password`.

- Login gives one message for an unknown email and a wrong password. Registration and password reset answer the same way whether or not the account exists, so the forms can't be used to look up members.
- An email belongs to one account. Supabase joins a Google login to an existing account only when the email is verified on both sides.
- Google is hidden until its credentials are set in Supabase; then set `GOOGLE_SIGN_IN` in `packages/data/src/config.js`.
- Supabase's built-in email reaches only members of the project's own team. The public can register only after an email service (SMTP) is connected.

## Video

`src/services/video/index.js` picks the provider. Each one implements:

```
createPlayer({ startAt, duration, onTime }) => { play, pause, setRate, destroy }
```

The current provider is a clock that runs 20 times faster than real time. When a real one is connected, set `private.settings.max_watch_speed` to 2.5. Progress moves only while playing, so opening a lesson doesn't count as watching it.

## Routing on GitHub Pages

Pages can't rewrite addresses. The build copies `index.html` into every address known at build time (`src/routes.js`) and `404.html`, so refreshing any address works. The pages of single orders, results and certificates display correctly but return status 404 on a refresh; this goes away on a host with rewrites.

Catalog filters are kept in the address (`/courses?specialty=renal&price=free`), so a filtered list can be shared.

## Before launch

- Remove the `noindex` tag and the sample notice.
- Replace the placeholder logo, and the AI-generated photos if real ones are available.
- Add the instructor's biography, degrees and photo.
- Write the terms of use and privacy policy, and link them from registration.
- Connect an email service, and Google sign-in if wanted.
- Consider moving the database to Singapore, closer to Myanmar, before the first real student: push the migrations to a new project there and change `config.js`.
- Turn on backups. The free Supabase plan has none and pauses an unused project.
- Remove the admin redirect in `404.html` (`scripts/assemble.mjs`) once the admin app has its own host.
- Have clinicians review all medical content.
