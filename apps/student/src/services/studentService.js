import { courses, lessonsByCourse } from '../mocks/courses.js';
import { ebooks } from '../mocks/ebooks.js';
import { issueCertificate } from './certificateService.js';
import { respond } from './courseService.js';
import { initialProgress, update, withActivity } from './demoStore.js';

/** First load of the portal. In Phase 8 this fetches the student's rows. */
export const loadPortal = () => respond().then(() => true);

export const startSession = () => update(() => ({ session: true }));
export const endSession = () => update(() => ({ session: false }));
export const saveName = async (name) => {
  await respond();
  update(() => ({ name: name.trim() }));
};

export const findCourse = (id) => courses.find((c) => c.id === id);
export const getLessons = (courseId) => lessonsByCourse[courseId] ?? [];
export const findCourseOfLesson = (lessonId) =>
  findCourse(Object.keys(lessonsByCourse).find((id) => lessonsByCourse[id].some((l) => l.id === lessonId)));
export const getEbooks = () => ebooks;

export function enrolFree(courseId) {
  update((s) => (s.enrolled[courseId] ? {} : {
    enrolled: { ...s.enrolled, [courseId]: new Date().toISOString() },
    activity: withActivity(s, { type: 'enrolled', courseId }),
  }));
}

/** Watched time comes from the player. A finished lesson stays finished when it's watched again. */
export function recordTime(lesson, time) {
  update((s) => ({ position: { ...s.position, [lesson.id]: time } }));
  if (time < lesson.duration) return;
  const course = findCourseOfLesson(lesson.id);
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
  const finished = lessons.filter((l) => done[l.id]).length;
  return {
    total: lessons.length,
    finished,
    percent: lessons.length ? Math.round((finished / lessons.length) * 100) : 0,
    next: lessons.find((l) => !done[l.id]) ?? lessons[0],
  };
}
