# Architecture

## Layout

```
apps/student        Public site and student portal
apps/admin          Admin dashboard
packages/demo       Sample data and the browser stores that both apps use until Phase 8
packages/ui         Design system: tokens, base styles, shared components
packages/i18n       Language provider: text lookup, bilingual content, digits and prices
```

Student and admin are separate apps in one repository, so admin code never ships in the student bundle while both use the same design system. The sample publishes them on one address, because browser storage is shared only within an origin. For launch, build the admin app with `ADMIN_BASE_PATH=/` and give it its own host.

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

Pages change data only through `src/services`; they may read the stores in `packages/demo` directly. In Phase 8 the service functions and the stores' `use…` hooks change to Supabase queries. Interface text lives in `src/locales`; course and exam content carries `{ my, en }` fields.

Frontend checks are for convenience only. Course access, prices, exam grading and payment approval must be enforced by the backend (row level security and server functions). The sample question ships with its answer; real exams must not.

## Student portal

Screens are in `src/portal`. Until Phase 8, `packages/demo/src/student.js` keeps the sample student's data in `localStorage`; only the services write to it. The browser can edit all of it, so none of these checks protect anything yet. The backend has to own these rules:

| Area | Rule |
| --- | --- |
| Orders | `awaiting → checking → approved`, or `rejected` and back to `checking` with a new receipt. One open order per course, no order for a course already owned, a transaction number is used once, and a decision applies only while the order is being checked |
| Prices | Copied to the order from the course on the server, never sent by the browser |
| Receipts | Private storage, readable by the student and payment staff only. The sample keeps the image in the browser |
| Exams | Questions are drawn, timed and graded on the server, and answers are sent only after the exam is handed in. The sample ships them with the page |
| Certificates | Issued once per course, when every lesson is complete and the exam is passed. The student's name is copied at that moment. `/verify` should show only name, course and date |
| Progress | Watched time comes from the player. A finished lesson stays finished |

## Admin app

`src/pages.js` lists every page with its menu group and the permission it needs. The menu, the page guard and the services all use it or `requirePermission`. That guards against mistakes, not attackers: the backend must check the role on every write.

- `components/ListPage.jsx` and `components/RecordForm.jsx` draw the lists and forms from column and field definitions, so a new kind of record needs little code.
- `services/adminStore.js` holds the made-up students, orders, staff and activity log. The catalogue and the live sample student come from `packages/demo`; `services/peopleService.js` merges them.

| Area | Rule for the backend |
| --- | --- |
| Payments | A decision applies only to an order being checked, in one transaction. A transaction number can be approved once. A coupon use counts at approval, and its limit has to be checked again then |
| Activity log | Written by the server for every change, and never editable |
| Courses, questions | Hidden or retired, never deleted, because orders and results point to them. A question's type is fixed once saved |
| Certificates | Cancelled, never deleted, so a check can say so |
| Staff | At least one active owner. Permissions belong to roles; the owner always has all of them |

Students can't buy a subscription online yet; staff add the time on the student's page.

## Accounts

`src/services/authService.js` stands in for Supabase Auth. It discards what it receives: nothing typed into the forms is sent, logged or stored. Rules the backend has to keep:

- Login gives one message for an unknown email and a wrong password, and registration and password reset answer the same way whether or not the account exists, so the forms can't be used to look up members.
- An email belongs to one account. Registering with a known email sends a login link instead of opening a second account, and a Google login joins an existing account only when Google reports the same verified email.
- The new-password page, opened from the reset email, still has to be built with the backend.

To see the failure states, log in as `wrong@example.com` or add `?mock=error`.

## Video

`src/services/video/index.js` picks the provider. Each one implements:

```
createPlayer({ startAt, duration, onTime }) => { play, pause, setRate, destroy }
```

The current provider is a clock that runs faster than real time. Progress moves only while playing, so opening a lesson doesn't count as watching it.

## Routing on GitHub Pages

Pages can't rewrite addresses. The build copies `index.html` into every address known at build time (`src/routes.js`) and `404.html`, so refreshing any address works. Orders, results and certificates are made in the browser; their pages display correctly but return status 404 on a refresh; this goes away on a host with rewrites.

Catalog filters are kept in the address (`/courses?specialty=renal&price=free`), so a filtered list can be shared.

## Before launch

- Remove the `noindex` tag and the sample notice.
- Replace the placeholder logo, and the AI-generated photos if real ones are available.
- Add the instructor's biography, degrees and photo.
- Write the terms of use and privacy policy, and link them from registration.
- Remove the sample-student login, the admin app's staff picker, the link from an order to the admin app, and the admin redirect in `404.html` (`scripts/assemble.mjs`).
- Have clinicians review all medical content.
