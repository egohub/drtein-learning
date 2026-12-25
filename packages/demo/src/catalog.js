import { categories, courses, instructors, lessons, plans, sections } from './content/courses.js';
import { ebooks } from './content/ebooks.js';
import { exams, questions, topics } from './content/exams.js';
import { createStore } from './createStore.js';

/** Everything the admin app edits and the student site shows. */
const initial = () => ({
  categories, instructors, courses, sections, lessons, ebooks, questions, exams, plans,
  topics: Object.entries(topics).map(([id, name]) => ({ id, name })),
  coupons: [],
  /** { kbzpay: { name, number }, ... }. Kept in this browser. Never commit a real account. */
  accounts: {},
});

const store = createStore('drtein.demo.catalog', initial);
export const getCatalog = store.get;
export const useCatalog = store.use;
export const updateCatalog = store.update;
export const resetCatalog = () => store.update(initial);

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
  return lesson && findCourse(groups.find((s) => s.id === lesson.sectionId).courseId);
}
export const examOf = (courseId) => getCatalog().exams.find((e) => e.courseId === courseId && e.status === 'available');

/** Why this coupon can't be used, or null. */
export function couponProblem(coupon, course) {
  if (!coupon || !coupon.active || (coupon.courseId && coupon.courseId !== course.id)) return 'couponUnknown';
  if (coupon.expiresAt && new Date(`${coupon.expiresAt}T23:59:59`) < new Date()) return 'couponExpired';
  if (coupon.maxUses && coupon.used >= coupon.maxUses) return 'couponUsedUp';
  return discounted(course.price, coupon) > 0 ? null : 'couponUnknown';
}
export const discounted = (price, coupon) =>
  coupon.kind === 'percent' ? Math.round((price * (100 - coupon.amount)) / 100) : price - coupon.amount;
