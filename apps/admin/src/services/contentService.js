import { PAYMENT_METHODS, fail, getCatalog, getLessons, run, supabase, updateCatalog } from '@drtein/data';
import { refresh, refreshCatalog } from './adminStore.js';

/** The database column of each field that the forms can change. */
const COLUMNS = {
  categories: ['name'],
  topics: ['name'],
  instructors: ['name', 'degrees', 'bio'],
  courses: ['slug', 'title', 'summary', 'objectives', 'category', 'instructorId', 'access', 'price', 'status', 'curve', 'tone'],
  sections: ['courseId', 'title'],
  lessons: ['sectionId', 'title', 'duration'],
  ebooks: ['courseId', 'title', 'summary', 'status'],
  questions: ['topic', 'type', 'stem', 'options', 'answer', 'explanation', 'status'],
  exams: ['courseId', 'title', 'count', 'minutes', 'passPercent', 'maxAttempts', 'status'],
  coupons: ['code', 'kind', 'amount', 'courseId', 'expiresAt', 'maxUses', 'active'],
};
const snake = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
const toRow = (table, record) => Object.fromEntries(COLUMNS[table].map((c) => [snake(c), record[c] === '' ? null : record[c] ?? null]));
const keyOf = (table) => (table === 'coupons' ? 'code' : 'id');

/** A change that the access rules refuse touches no row and gives no error, so the answer has to be counted. */
async function mustChange(query) {
  if (!(await run(query.select())).length) throw fail('noPermission');
}
const insertRow = (table, row) => run(supabase.from(table).insert(row));
const updateRow = (table, id, row) => mustChange(supabase.from(table).update(row).eq(keyOf(table), id));

/** Parts of a record that have a table of their own. */
const PARTS = {
  lessons: (id, { videoId }) => run(videoId
    ? supabase.from('lesson_videos').upsert({ lesson_id: id, video_id: videoId })
    : supabase.from('lesson_videos').delete().eq('lesson_id', id)),
  ebooks(id, { body, volumes, equations }) {
    return run(supabase.from('ebook_contents').upsert({ ebook_id: id, content: { body, volumes, equations } }));
  },
  async exams(id, { bank }) {
    // New ones go in before the old ones leave, so an open exam never runs short.
    await run(supabase.from('exam_questions').upsert(bank.map((q) => ({ exam_id: id, question_id: q })), { ignoreDuplicates: true }));
    const old = (getCatalog().exams.find((e) => e.id === id)?.bank ?? []).filter((q) => !bank.includes(q));
    if (old.length) await run(supabase.from('exam_questions').delete().eq('exam_id', id).in('question_id', old));
  },
};

/** Adds the record, or changes the one with its id. */
export async function saveRecord(table, record) {
  const row = toRow(table, record);
  if (record.id) {
    await PARTS[table]?.(record.id, record);
    await updateRow(table, record.id, row);
  } else if (table === 'coupons') {
    await insertRow(table, row);
  } else {
    const id = `${table}-${crypto.randomUUID().slice(0, 8)}`;
    const sort = Math.max(-1, ...getCatalog()[table].map((r) => r.sort)) + 1;
    // An exam opens only once its questions are in.
    const opens = table === 'exams' && row.status === 'available';
    await insertRow(table, { ...row, id, sort, ...(opens ? { status: 'draft' } : {}) });
    await PARTS[table]?.(id, record);
    if (opens) await updateRow(table, id, { status: 'available' });
  }
  await refresh(refreshCatalog);
}

/** Only records that nothing else points to can be deleted. The rest are hidden with their status. */
const USED = {
  categories: (c, id) => c.courses.some((r) => r.category === id),
  topics: (c, id) => c.questions.some((r) => r.topic === id),
  instructors: (c, id) => c.courses.some((r) => r.instructorId === id),
  sections: (c, id) => c.lessons.some((r) => r.sectionId === id),
  lessons(c, id) {
    const { courseId } = c.sections.find((s) => s.id === c.lessons.find((l) => l.id === id).sectionId);
    return c.courses.find((r) => r.id === courseId).status === 'available' && getLessons(courseId, c).length === 1;
  },
};
export const isUsed = (table, id, catalog) => Boolean(USED[table]?.(catalog, id));

export async function removeRecord(table, id) {
  await mustChange(supabase.from(table).delete().eq(keyOf(table), id));
  await refresh(refreshCatalog);
}

/** Moves wait for each other, so quick presses can't mix up the order. */
let moving = Promise.resolve();
/** Moves a section or lesson one place among those that share its parent. */
export function moveRecord(table, id, step) {
  const parent = table === 'sections' ? 'courseId' : 'sectionId';
  const list = getCatalog()[table];
  const record = list.find((r) => r.id === id);
  const family = list.filter((r) => r[parent] === record[parent]);
  const other = family[family.indexOf(record) + step];
  if (!other) return Promise.resolve();
  const sorts = { [record.id]: other.sort, [other.id]: record.sort };
  // The page shows the new order at once.
  updateCatalog((c) => ({ [table]: c[table].map((r) => (r.id in sorts ? { ...r, sort: sorts[r.id] } : r)).sort((a, b) => a.sort - b.sort) }));
  moving = moving.catch(() => {}).then(async () => {
    try {
      for (const [key, sort] of Object.entries(sorts)) await updateRow(table, key, { sort });
    } catch (error) {
      await refresh(refreshCatalog);
      throw error;
    }
  });
  return moving;
}

export async function savePlans(plans) {
  await mustChange(supabase.from('plans').upsert({ only_row: true, ...plans }));
  await refresh(refreshCatalog);
}

/** Saves only what changed, so the log shows one line for each account. An empty one is removed. */
export async function saveAccounts(accounts) {
  const old = getCatalog().accounts;
  for (const method of PAYMENT_METHODS) {
    const { name, number } = accounts[method];
    if (name === (old[method]?.name ?? '') && number === (old[method]?.number ?? '')) continue;
    const table = supabase.from('payment_accounts');
    await mustChange(number ? table.upsert({ method, name, number }) : table.delete().eq('method', method));
  }
  await refresh(refreshCatalog);
}
