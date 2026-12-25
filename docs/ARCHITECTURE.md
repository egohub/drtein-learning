# Architecture

## Layout

```
apps/student        Public site and student portal
apps/admin          Not started. A separate app with its own deployment (Phase 5)
packages/ui         Design system: tokens, base styles, shared components
packages/i18n       Language provider: text lookup, bilingual content, digits and prices
```

Student and admin are separate apps in one repository, so admin code never ships to students while both use the same design system.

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

Components call `src/services`, never `src/mocks`. In Phase 8 the service functions change to Supabase queries and the components stay as they are. Interface text lives in `src/locales`; course and exam content carries `{ my, en }` fields.

Frontend checks are for convenience only. Course access, prices, exam grading and payment approval must be enforced by the backend (row level security and server functions). The sample question ships with its answer; real exams must not.

## Student portal

Screens are in `src/portal`. Until Phase 8, `services/demoStore.js` keeps the sample student's data in `localStorage`; only the services write to it. The browser can edit all of it, so none of these checks protect anything yet. The backend has to own these rules:

| Area | Rule |
| --- | --- |
| Orders | `awaiting → checking → approved`, or `rejected` and back to `checking` with a new receipt. One open order per course, no order for a course already owned, a transaction number is used once, and a decision applies only while the order is being checked |
| Prices | Copied to the order from the course on the server, never sent by the browser |
| Receipts | Private storage, readable by the student and payment staff only. The sample keeps just the file name |
| Exams | Questions are drawn, timed and graded on the server, and answers are sent only after the exam is handed in. The sample ships them with the page |
| Certificates | Issued once per course, when every lesson is complete and the exam is passed. The student's name is copied at that moment. `/verify` should show only name, course and date |
| Progress | Watched time comes from the player. A finished lesson stays finished |

The approve and reject buttons on an order stand in for payment staff. Remove them when the admin dashboard exists (Phase 5).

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
- Remove the sample-student login and the approve and reject buttons on orders.
- Have clinicians review all medical content.
