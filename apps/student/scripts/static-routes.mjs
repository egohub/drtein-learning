/**
 * GitHub Pages has no rewrite rules, so a refresh on /login would be a 404. Each known route gets its
 * own copy of index.html, and 404.html (which Pages serves for any other address) covers the rest.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATIC_ROUTES } from '../src/routes.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const index = path.join(dist, 'index.html');

for (const route of STATIC_ROUTES) {
  await mkdir(path.join(dist, route), { recursive: true });
  await copyFile(index, path.join(dist, route, 'index.html'));
}
await copyFile(index, path.join(dist, '404.html'));
