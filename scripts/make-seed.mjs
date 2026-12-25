/** Writes supabase/seed.sql from the sample content, so the database starts with the same catalogue. */
import { writeFile } from 'node:fs/promises';
import { categories, courses, ebooks, exams, instructors, lessons, questions, sections, topics } from '../packages/data/src/content/index.js';

const quote = (v) => {
  if (v === undefined || v === null) return 'null';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return `'${(typeof v === 'object' ? JSON.stringify(v) : v).replaceAll("'", "''")}'`;
};
const insert = (table, columns, rows) =>
  `insert into public.${table} (${columns.join(', ')}) values\n${rows.map((r) => `  (${r.map(quote).join(', ')})`).join(',\n')};\n`;
const table = (name, rows, fields) =>
  insert(name, [...Object.keys(fields), 'sort'], rows.map((r, i) => [...Object.values(fields).map((f) => (typeof f === 'function' ? f(r) : r[f])), i]));

const courseFields = { id: 'id', slug: 'slug', title: 'title', summary: 'summary', category: 'category', instructor_id: 'instructorId', access: 'access', price: (c) => c.price ?? 0, curve: 'curve', tone: 'tone' };
const sql = [
  '-- Made by scripts/make-seed.mjs. Sample exam questions and eBook: a clinician has to review them before real use.',
  table('categories', categories, { id: 'id', name: 'name' }),
  table('topics', Object.entries(topics).map(([id, name]) => ({ id, name })), { id: 'id', name: 'name' }),
  table('instructors', instructors, { id: 'id', name: 'name', degrees: 'degrees', bio: 'bio' }),
  table('courses', courses, courseFields),
  table('sections', sections, { id: 'id', course_id: 'courseId', title: 'title' }),
  table('lessons', lessons, { id: 'id', section_id: 'sectionId', title: 'title', duration: 'duration' }),
  '-- A course needs its lessons before it can open.',
  ...courses.map((c) => `update public.courses set status = ${quote(c.status)} where id = ${quote(c.id)};`),
  '',
  table('ebooks', ebooks, { id: 'id', course_id: 'courseId', title: 'title', summary: 'summary', status: 'status' }),
  insert('ebook_contents', ['ebook_id', 'content'], ebooks.map(({ id, courseId, status, title, summary, ...content }) => [id, content])),
  table('questions', questions, { id: 'id', topic: 'topic', type: 'type', stem: 'stem', options: 'options', answer: (q) => ({ toJSON: () => q.answer }), explanation: 'explanation', status: 'status' }),
  table('exams', exams, { id: 'id', course_id: 'courseId', title: 'title', count: 'count', minutes: 'minutes', pass_percent: 'passPercent', max_attempts: 'maxAttempts', status: 'status' }),
  insert('exam_questions', ['exam_id', 'question_id'], exams.flatMap((e) => e.bank.map((q) => [e.id, q]))),
].join('\n');
await writeFile(new URL('../supabase/seed.sql', import.meta.url), sql);
