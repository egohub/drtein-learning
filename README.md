# DrTein Learning

Online medical education platform for doctors and health professionals in Myanmar, in Burmese and English.

**Status:** in testing. Both apps run on a real database with real accounts. Videos are a stand-in, and the public can't register until an email service is connected. Course names and prices come from the PHYSIOLOGY101 site; the lessons, exam questions and eBook are samples that a clinician hasn't reviewed.
Live: https://egohub.github.io/drtein-learning/ and https://egohub.github.io/drtein-learning/admin/

## Run it

```bash
npm install
npm run dev        # student site
npm run dev:admin  # admin app, in a second terminal; open it at /drtein-learning/admin/ on the student site's address
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds both apps into `apps/student/dist` |
| `sh supabase/tests/run.sh` | Tries every access rule on a throwaway PostgreSQL (`PG_BIN` is the folder of its programs) |
| `npm run check:i18n` | Fails if a translation is missing or Burmese text is hardcoded in a component |

A push to `main` publishes to GitHub Pages.

The apps use the hosted database unless you name another. To work on a copy, with Docker running:

```bash
npx supabase start
```

Put the address and publishable key it prints in `.env.local` of both apps as `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`. Its emails arrive at http://localhost:54324.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the code is organised.

This repository is public. Never commit API keys, student data or real payment account numbers.
