/**
 * GitHub Pages has no rewrite rules, so a refresh on /login would be a 404. Each fixed route gets its
 * own copy of index.html, and 404.html (which Pages serves for any other address) covers the rest.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLANNED_ROUTES } from '../src/routes.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const index = path.join(dist, 'index.html');

for (const { path: route } of PLANNED_ROUTES.filter((r) => !r.path.includes(':'))) {
  await mkdir(path.join(dist, route), { recursive: true });
  await copyFile(index, path.join(dist, route, 'index.html'));
}
await copyFile(index, path.join(dist, '404.html'));
