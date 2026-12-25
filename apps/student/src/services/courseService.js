import { getCatalog, getSections, respond, sampleQuestion } from '@drtein/demo';

/**
 * The only place the UI gets content from. In Phase 8 these bodies become Supabase queries and the
 * components stay as they are.
 */
const isPublic = (course) => course.status !== 'draft';

const describe = (course) => {
  const sections = getSections(course.id).filter((s) => s.lessons.length);
  return {
    ...course,
    categoryName: getCatalog().categories.find((c) => c.id === course.category)?.name,
    sections,
    lessons: sections.reduce((n, s) => n + s.lessons.length, 0),
  };
};

export async function listCourses() {
  await respond();
  const { categories, courses } = getCatalog();
  return { categories, courses: courses.filter(isPublic).map(describe) };
}

/** Resolves to null when no course has this slug. `related` is the rest of the same specialty. */
export async function getCourse(slug) {
  await respond();
  const { courses, instructors } = getCatalog();
  const course = courses.filter(isPublic).find((c) => c.slug === slug);
  if (!course) return null;
  return {
    course: describe(course),
    instructor: instructors.find((i) => i.id === course.instructorId),
    related: courses.filter((c) => isPublic(c) && c.category === course.category && c.id !== course.id).map(describe),
  };
}

export async function listInstructors() {
  await respond();
  const { courses, instructors } = getCatalog();
  return instructors.map((i) => ({ ...i, courses: courses.filter((c) => isPublic(c) && c.instructorId === i.id) }));
}

export const getPlans = () => getCatalog().plans;
export const getSampleQuestion = () => sampleQuestion;
/** null when nothing is sold one by one. */
export const getCoursePriceRange = () => {
  const prices = getCatalog().courses.filter((c) => isPublic(c) && c.access === 'purchase').map((c) => c.price);
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;
};
