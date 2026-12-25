/** Fails when the Burmese and English files don't have the same keys, or the source uses a missing key. */
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../src/', import.meta.url);
const load = async (lang) => JSON.parse(await readFile(new URL(`locales/${lang}.json`, root), 'utf8'));
const flatten = (node, prefix = '') =>
  Object.entries(node).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

const [my, en] = [flatten(await load('my')), flatten(await load('en'))];
const problems = [
  ...my.filter((k) => !en.includes(k)).map((k) => `missing in en.json: ${k}`),
  ...en.filter((k) => !my.includes(k)).map((k) => `missing in my.json: ${k}`),
];
for (const file of await readdir(root, { recursive: true })) {
  if (!/\.jsx?$/.test(file)) continue;
  const source = await readFile(new URL(file, root), 'utf8');
  for (const [, key] of source.matchAll(/\bt\('([\w.]+)'/g)) {
    if (!my.some((k) => k === key || k.startsWith(`${key}.`))) problems.push(`${file} uses unknown key: ${key}`);
  }
  if (!file.startsWith('mocks/') && /[\u1000-\u109F]/.test(source)) problems.push(`${file} has hardcoded Burmese text`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`i18n ok: ${my.length} keys in both languages`);
