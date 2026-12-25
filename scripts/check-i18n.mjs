/** Fails when an app's Burmese and English files don't have the same keys, or its source uses a missing key. */
import { readFile, readdir } from 'node:fs/promises';

const flatten = (node, prefix = '') =>
  Object.entries(node).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

let failed = false;
for (const app of ['student', 'admin']) {
  const root = new URL(`../apps/${app}/src/`, import.meta.url);
  const load = async (lang) => flatten(JSON.parse(await readFile(new URL(`locales/${lang}.json`, root), 'utf8')));
  const [my, en] = [await load('my'), await load('en')];
  const problems = [
    ...my.filter((k) => !en.includes(k)).map((k) => `missing in en.json: ${k}`),
    ...en.filter((k) => !my.includes(k)).map((k) => `missing in my.json: ${k}`),
  ];
  for (const file of await readdir(root, { recursive: true })) {
    if (!/\.jsx?$/.test(file)) continue;
    const source = await readFile(new URL(file, root), 'utf8');
    for (const [, key] of source.matchAll(/\bt\('([\w.-]+)'/g)) {
      if (!my.some((k) => k === key || k.startsWith(`${key}.`))) problems.push(`${file} uses unknown key: ${key}`);
    }
    if (!file.startsWith('mocks/') && /[\u1000-\u109F]/.test(source)) problems.push(`${file} has hardcoded Burmese text`);
  }
  if (problems.length) failed = true;
  console.log(problems.length ? `${app}:\n${problems.join('\n')}` : `i18n ok, ${app}: ${my.length} keys in both languages`);
}
process.exit(failed ? 1 : 0);
