import { findCourseOfLesson, getCatalog, getLessons, initialProgress, lessonsDone, respond, update, withActivity } from '@drtein/demo';
import { issueCertificate } from './certificateService.js';

export { findCourse, findCourseOfLesson, getLessons, getSections } from '@drtein/demo';

/** First load of the portal. In Phase 8 this fetches the student's rows. */
export const loadPortal = () => respond().then(() => true);

export const startSession = () => update(() => ({ session: true }));
export const endSession = () => update(() => ({ session: false }));
export const saveName = async (name) => {
  await respond();
  update(() => ({ name: name.trim() }));
};

export const getEbooks = () => getCatalog().ebooks.filter((b) => b.status === 'available');

/** A free course is the student's for good. A subscription course is open while the subscription runs. */
export function startCourse({ id: courseId, access }) {
  const place = access === 'subscription' ? 'viaPlan' : 'enrolled';
  update((s) => (s[place][courseId] ? {} : {
    [place]: { ...s[place], [courseId]: new Date().toISOString() },
    activity: withActivity(s, { type: 'enrolled', courseId }),
  }));
}

/** Watched time comes from the player. A finished lesson stays finished when it's watched again. */
export function recordTime(lesson, time) {
  update((s) => ({ position: { ...s.position, [lesson.id]: time } }));
  if (time < lesson.duration) return;
  const course = findCourseOfLesson(lesson.id);
  if (!course) return; // An admin deleted the lesson while it was playing.
  update((s) => (s.done[lesson.id] ? {} : {
    done: { ...s.done, [lesson.id]: new Date().toISOString() },
    activity: withActivity(s, { type: 'lessonDone', courseId: course.id, lessonId: lesson.id }),
  }));
  issueCertificate(course.id);
}

export const resetProgress = () => update((s) => ({ position: { ...s.position, ...initialProgress().position }, done: initialProgress().done }));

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
