import { categories, courses, plans, sampleLessons, sampleQuestion } from '../mocks/courses.js';

/**
 * The only place the UI gets content from. In Phase 8 these bodies become Supabase queries and the
 * components stay as they are.
 *
 * Add ?mock=error or ?mock=slow to the address to see the error and loading states.
 */
const mode = () => new URLSearchParams(window.location.search).get('mock');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let failedOnce = false;

export async function listCourses() {
  await wait(mode() === 'slow' ? 5000 : 350);
  if (mode() === 'error' && !failedOnce) {
    failedOnce = true; // The retry succeeds, so the recovery path can be tried too.
    throw new Error('Mock failure');
  }
  return { categories, courses };
}

export const getPlans = () => plans;
export const getSampleQuestion = () => sampleQuestion;
export const getSampleLessons = () => sampleLessons;
export const getCoursePriceRange = () => {
  const prices = courses.filter((c) => c.access === 'purchase').map((c) => c.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
};
