# DrTein Learning

Online medical education platform for doctors and health professionals in Myanmar, in Burmese and English.

**Status:** design sample. The public pages, student portal and admin dashboard are built with sample data; the backend is not. Nothing typed into either app is sent anywhere, and every change stays in the browser. Course names and prices come from the PHYSIOLOGY101 site; the lessons, exam questions and eBook are samples that a clinician hasn't reviewed.
Live sample: https://egohub.github.io/drtein-learning/ and https://egohub.github.io/drtein-learning/admin/

## Run it

```bash
npm install
npm run dev        # student site
npm run dev:admin  # admin app, in a second terminal; open it at /drtein-learning/admin/ on the student site's address
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds both apps into `apps/student/dist` |
| `npm run check:i18n` | Fails if a translation is missing or Burmese text is hardcoded in a component |

A push to `main` publishes to GitHub Pages. Add `?mock=error` or `?mock=slow` to the address to see the error and loading states.

To try the portal, open `/login` and choose "Enter as the sample student". **Settings → Start over** clears what you've done.

To try the admin app, choose a member of staff; there is no password. Both apps share their data within one browser, so an order placed as the student can be approved in the admin app, and an edited course changes on the student site. **Settings → Start again** in the admin app resets both.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the code is organised.

This repository is public. Never commit API keys, student data or real payment account numbers.
