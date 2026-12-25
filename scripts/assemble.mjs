/**
 * Puts both apps into apps/student/dist, the folder that GitHub Pages publishes. Pages has one 404.html
 * for the whole site and no rewrite rules, so each fixed admin page gets its own index.html, and the
 * shared 404.html hands any other admin address to the admin app.
 */
import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES } from '../apps/admin/src/pages.js';

const from = fileURLToPath(new URL('../apps/admin/dist/', import.meta.url));
const site = fileURLToPath(new URL('../apps/student/dist/', import.meta.url));
const admin = path.join(site, 'admin');

await rm(admin, { recursive: true, force: true });
await cp(from, admin, { recursive: true });
for (const page of ['login', ...PAGES.map((p) => p.page).filter(Boolean)]) {
  await mkdir(path.join(admin, page), { recursive: true });
  await copyFile(path.join(admin, 'index.html'), path.join(admin, page, 'index.html'));
}

const redirect = `<script>
      const admin = '${process.env.BASE_PATH ?? '/drtein-learning/'}admin/';
      if (location.pathname.startsWith(admin)) location.replace(admin + '?to=' + encodeURIComponent(location.pathname.slice(admin.length) + location.search));
    </script>`;
const notFound = path.join(site, '404.html');
await writeFile(notFound, (await readFile(notFound, 'utf8')).replace('<head>', `<head>\n    ${redirect}`));
