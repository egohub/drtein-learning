# DrTein Learning

Online medical education platform for doctors and health professionals in Myanmar, in Burmese and English.

**Status:** design sample. The public pages are built (home, courses, instructors, login, registration, password reset); the student portal and admin dashboard are not. Account forms are mock-ups and send nothing. Course names and prices come from the PHYSIOLOGY101 site; the exam question and lesson demo are samples.
Live sample: https://egohub.github.io/drtein-learning/

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the student site into `apps/student/dist` |
| `npm run check:i18n` | Fails if a translation is missing or Burmese text is hardcoded in a component |

A push to `main` publishes to GitHub Pages. Add `?mock=error` or `?mock=slow` to the address to see the error and loading states.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the code is organised.

This repository is public. Never commit API keys, student data or real payment account numbers.
