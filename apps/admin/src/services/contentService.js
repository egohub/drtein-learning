import { getCatalog, getLessons, respond, updateCatalog } from '@drtein/demo';
import { fail, requirePermission, writeLog } from './adminStore.js';

const NEEDS = { coupons: 'payments', accounts: 'settings', plans: 'payments' };
const newId = (table) => `${table}-${crypto.randomUUID().slice(0, 8)}`;
const taken = (table, record, key) => getCatalog()[table].some((r) => r.id !== record.id && r[key] === record[key]);

/** Checks that need the other records. Each throws the error key that the form shows. */
const checks = {
  courses(course) {
    if (taken('courses', course, 'slug')) throw fail('slugTaken');
    if (course.status === 'available' && !getLessons(course.id).length) throw fail('courseNeedsLesson');
  },
  coupons(coupon) {
    if (taken('coupons', coupon, 'code')) throw fail('codeTaken');
  },
  exams(exam) {
    if (exam.status === 'available' && getCatalog().exams.some((e) => e.id !== exam.id && e.courseId === exam.courseId && e.status === 'available')) throw fail('examExists');
  },
};

/** Adds the record, or replaces the one with its id. Returns the id. */
export async function saveRecord(table, record) {
  requirePermission(NEEDS[table] ?? 'content');
  await respond();
  checks[table]?.(record);
  const id = record.id ?? newId(table);
  const added = !record.id;
  updateCatalog((c) => ({ [table]: added ? [...c[table], { ...record, id }] : c[table].map((r) => (r.id === id ? { ...r, ...record } : r)) }));
  writeLog(added ? 'added' : 'changed', record.title ?? record.name ?? record.stem ?? record.code);
  return id;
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
  requirePermission(NEEDS[table] ?? 'content');
  await respond();
  const record = getCatalog()[table].find((r) => r.id === id);
  if (!record) return;
  if (isUsed(table, id, getCatalog())) throw fail('inUse');
  updateCatalog((c) => ({ [table]: c[table].filter((r) => r.id !== id) }));
  writeLog('deleted', record.title ?? record.name ?? record.code);
}

/** Moves a section or lesson one place among those that share its parent. */
export function moveRecord(table, id, step) {
  requirePermission('content');
  const parent = table === 'sections' ? 'courseId' : 'sectionId';
  updateCatalog((c) => {
    const list = [...c[table]];
    const from = list.findIndex((r) => r.id === id);
    let to = from + step;
    while (list[to] && list[to][parent] !== list[from][parent]) to += step;
    if (!list[to]) return {};
    [list[from], list[to]] = [list[to], list[from]];
    return { [table]: list };
  });
}

export async function savePlans(plans) {
  requirePermission(NEEDS.plans);
  await respond();
  updateCatalog(() => ({ plans }));
  writeLog('plansChanged');
}

export async function saveAccounts(accounts) {
  requirePermission(NEEDS.accounts);
  await respond();
  updateCatalog(() => ({ accounts }));
  writeLog('accountsChanged');
}
