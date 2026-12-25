import { fromRow, rows, run, supabase } from './client.js';
import { createStore } from './createStore.js';

/** What the site teaches and sells. Filled by loadCatalog; the database decides which rows a visitor gets. */
const memberTables = () => ({ topics: [], exams: [], ebooks: [], accounts: {} });
const staffTables = () => ({ questions: [], coupons: [] });
const store = createStore(() => ({ categories: [], instructors: [], courses: [], sections: [], lessons: [], plans: null, ...memberTables(), ...staffTables() }));
export const getCatalog = store.get;
export const useCatalog = store.use;
export const updateCatalog = store.update;

const list = (table) => rows(table, { order: ['sort', 'id'] });

async function fetchPublic() {
  const [categories, instructors, courses, sections, lessons, plans] = await Promise.all([
    ...['categories', 'instructors', 'courses', 'sections', 'lessons'].map(list),
    run(supabase.from('plans').select('monthly, yearly').maybeSingle()),
  ]);
  return { categories, instructors, courses, sections, lessons, plans };
}

async function fetchMember() {
  const [topics, exams, ebooks, accounts] = await Promise.all([...['topics', 'exams', 'ebooks'].map(list), run(supabase.from('payment_accounts').select())]);
  return { topics, exams, ebooks, accounts: Object.fromEntries(accounts.map(({ method, ...account }) => [method, account])) };
}

/** A role gets empty lists for the tables it has no permission for. */
async function fetchStaff() {
  const [questions, bank, videos, contents, coupons] = await Promise.all([
    list('questions'),
    rows('exam_questions', { order: ['exam_id', 'question_id'] }),
    rows('lesson_videos', { order: 'lesson_id' }),
    rows('ebook_contents', { order: 'ebook_id' }),
    rows('coupons', { order: 'code' }),
  ]);
  return { questions, bank, videos, contents, coupons: coupons.map((c) => ({ ...c, id: c.code })) };
}

async function fetchCatalog(level) {
  const [open, member, staff] = await Promise.all([fetchPublic(), level !== 'public' && fetchMember(), level === 'staff' && fetchStaff()]);
  if (!staff) return { ...open, ...member };
  const { bank, videos, contents, ...rest } = staff;
  return {
    ...open, ...member, ...rest,
    lessons: open.lessons.map((l) => ({ ...l, videoId: videos.find((v) => v.lessonId === l.id)?.videoId })),
    exams: member.exams.map((e) => ({ ...e, bank: bank.filter((b) => b.examId === e.id).map((b) => b.questionId) })),
    ebooks: member.ebooks.map((b) => ({ ...b, ...contents.find((c) => c.ebookId === b.id)?.content })),
  };
}

const LEVELS = ['public', 'member', 'staff'];
let loaded = null;
/** Loads once for each level ('public', 'member' when signed in, 'staff' in the admin app). `fresh` loads again. */
export function loadCatalog(level, fresh = false) {
  if (!fresh && loaded && LEVELS.indexOf(loaded.level) >= LEVELS.indexOf(level)) return loaded.promise;
  const mine = { level };
  mine.promise = fetchCatalog(level).then(
    // A slower, older answer must not replace a newer one.
    (found) => { if (loaded === mine) store.update(() => found); else return loaded?.promise; },
    (error) => { if (loaded === mine) loaded = null; throw error; },
  );
  loaded = mine;
  return mine.promise;
}
/** On signing out: what only members or staff may see goes, and the next page loads again. */
export function forgetCatalog() {
  loaded = null;
  store.update((s) => ({ ...memberTables(), ...staffTables(), courses: s.courses.filter((c) => c.status !== 'draft') }));
}

export const findCourse = (id) => getCatalog().courses.find((c) => c.id === id);

/** [{ ...section, lessons }] in teaching order. */
export function getSections(courseId, catalog = getCatalog()) {
  return catalog.sections
    .filter((s) => s.courseId === courseId)
    .map((s) => ({ ...s, lessons: catalog.lessons.filter((l) => l.sectionId === s.id) }));
}
export const getLessons = (courseId, catalog) => getSections(courseId, catalog).flatMap((s) => s.lessons);
export function findCourseOfLesson(lessonId) {
  const { lessons: all, sections: groups } = getCatalog();
  const lesson = all.find((l) => l.id === lessonId);
  return lesson && findCourse(groups.find((s) => s.id === lesson.sectionId)?.courseId);
}
export const examOf = (courseId) => getCatalog().exams.find((e) => e.courseId === courseId && e.status === 'available');

/** The text of one eBook, or null when the reader has no right to it. */
export const loadEbookContent = async (id) => {
  const found = await run(supabase.from('ebook_contents').select('content').eq('ebook_id', id).maybeSingle());
  return found && fromRow(found).content;
};
