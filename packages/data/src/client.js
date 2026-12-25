import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config.js';

/** Both apps share one address, so one sign-in serves both. */
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: 'drtein.session' } });

/** An error whose `code` is the key of the text that the page shows. */
export const fail = (code) => Object.assign(new Error(code), { code });

const UNIQUE = { courses_slug_key: 'slugTaken', coupons_pkey: 'codeTaken', one_open_exam_per_course: 'examExists' };
function codeOf({ code, message = '' }) {
  if (code === 'P0001') return message; // Raised by our own database functions.
  if (code === '42501') return 'noPermission';
  if (code === '23503') return 'inUse';
  if (code === '23505') return Object.entries(UNIQUE).find(([name]) => message.includes(name))?.[1] ?? 'network';
  return 'network';
}

/** Awaits a query and returns its data, or throws. */
export async function run(query) {
  const { data, error } = await query;
  if (error) throw fail(codeOf(error));
  return data;
}
export const call = (name, args) => run(supabase.rpc(name, args));

/** course_id becomes courseId, and null becomes undefined. */
const camel = (name) => name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
export const fromRow = (row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [camel(key), value ?? undefined]));

const PAGE = 1000;
/** Every row of a table the reader may see. The server returns at most 1,000 at a time. */
export async function rows(table, { select = '*', order = 'id', ascending = true, filter = (q) => q } = {}) {
  const found = [];
  for (;;) {
    let query = filter(supabase.from(table).select(select));
    for (const column of [order].flat()) query = query.order(column, { ascending });
    const page = await run(query.range(found.length, found.length + PAGE - 1));
    found.push(...page);
    if (page.length < PAGE) return found.map(fromRow);
  }
}
