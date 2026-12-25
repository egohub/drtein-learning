import { categories, courses, instructors, plans, sampleLessons, sampleQuestion } from '../mocks/courses.js';

/**
 * The only place the UI gets content from. In Phase 8 these bodies become Supabase queries and the
 * components stay as they are.
 *
 * Add ?mock=error or ?mock=slow to the address to see the error and loading states.
 */
const mode = () => new URLSearchParams(window.location.search).get('mock');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let failedOnce = false;

async function respond() {
  await wait(mode() === 'slow' ? 5000 : 350);
  if (mode() === 'error' && !failedOnce) {
    failedOnce = true; // The retry succeeds, so the recovery path can be tried too.
    throw new Error('Mock failure');
  }
}

const withCategory = (course) => ({ ...course, categoryName: categories.find((c) => c.id === course.category).name });

export async function listCourses() {
  await respond();
  return { categories, courses: courses.map(withCategory) };
}

/** Resolves to null when no course has this slug. `related` is the rest of the same specialty. */
export async function getCourse(slug) {
  await respond();
  const course = courses.find((c) => c.slug === slug);
  if (!course) return null;
  return {
    course: withCategory(course),
    instructor: instructors.find((i) => i.courses.includes(course.id)),
    related: courses.filter((c) => c.category === course.category && c.id !== course.id).map(withCategory),
  };
}

export async function listInstructors() {
  await respond();
  return instructors.map((i) => ({ ...i, courses: courses.filter((c) => i.courses.includes(c.id)) }));
}

export const getPlans = () => plans;
export const getSampleQuestion = () => sampleQuestion;
export const getSampleLessons = () => sampleLessons;
export const getCoursePriceRange = () => {
  const prices = courses.filter((c) => c.access === 'purchase').map((c) => c.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
};
