# Architecture

## Layout

```
apps/student        Public site and, later, the student portal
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

## Video

`src/services/video/index.js` picks the provider. Each one implements:

```
createPlayer({ startAt, duration, onTime }) => { play, pause, setRate, destroy }
```

The current provider is a clock that runs faster than real time. Progress moves only while playing, so opening a lesson doesn't count as watching it.

## Routing on GitHub Pages

Pages can't rewrite addresses. The build copies `index.html` into each fixed route and to `404.html`, so refreshing any address works. Addresses with a parameter, such as `/courses/:slug`, display correctly but return status 404; this goes away on a host with rewrites.

## Before launch

- Remove the `noindex` tag and the sample notice.
- Replace the placeholder logo, and the AI-generated photos if real ones are available.
- Have clinicians review all medical content.
