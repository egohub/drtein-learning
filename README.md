# DrTein Learning

Online medical education platform for doctors and health professionals in Myanmar, in Burmese and English.

**Status:** design sample. The public pages and the student portal are built with sample data; the admin dashboard and backend are not. Nothing typed into the site is sent anywhere, and the sample student's progress stays in the browser. Course names and prices come from the PHYSIOLOGY101 site; the lessons, exam questions and eBook are samples that a clinician hasn't reviewed.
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

To try the portal, open `/login` and choose "Enter as the sample student". **Settings → Start over** clears what you've done.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the code is organised.

This repository is public. Never commit API keys, student data or real payment account numbers.
