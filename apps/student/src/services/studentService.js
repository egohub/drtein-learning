import { call, getCatalog, getLessons, getState, lessonsDone, loadCatalog, loadStudent, run, supabase, update } from '@drtein/data';

export { findCourse, findCourseOfLesson, getLessons, getSections } from '@drtein/data';

export const loadPortal = () => Promise.all([loadCatalog('member'), loadStudent()]);

export async function saveName(name) {
  await run(supabase.from('profiles').update({ name: name.trim() }).eq('id', getState().userId));
  await loadStudent(); // A certificate may have been waiting for the name.
}

export const getEbooks = () => getCatalog().ebooks.filter((b) => b.status === 'available');

/** A free course is the student's for good. A subscription course is open while the subscription runs. */
export async function startCourse({ id }) {
  await call('start_course', { course: id });
  await loadStudent();
}

const SAVE_EVERY = 5000;
let saved = { lessonId: null, at: 0 };

async function send(lesson, time) {
  saved = { lessonId: lesson.id, at: Date.now() };
  const done = await call('record_progress', { lesson: lesson.id, at_second: Math.round(time) });
  if (done && !getState().done[lesson.id]) await loadStudent(); // Brings a new certificate with it.
}

/** Called many times a second while a lesson plays. Saves every few seconds, and at the end or on `now`. */
export async function recordTime(lesson, time, now = false) {
  update((s) => ({ position: { ...s.position, [lesson.id]: time } }));
  const ended = time >= lesson.duration;
  if (!ended && !now && saved.lessonId === lesson.id && Date.now() - saved.at < SAVE_EVERY) return;
  try {
    await send(lesson, time);
  } catch (error) {
    if (!ended) return; // The next save covers this one.
    await new Promise((resolve) => { setTimeout(resolve, 2000); });
    await send(lesson, time);
  }
}

/** Lessons finished, and the one to open next. */
export function courseProgress(courseId, done) {
  const lessons = getLessons(courseId);
  const finished = lessonsDone(courseId, done);
  return {
    total: lessons.length,
    finished,
    percent: lessons.length ? Math.round((finished / lessons.length) * 100) : 0,
    next: lessons.find((l) => !done[l.id]) ?? lessons[0],
  };
}
