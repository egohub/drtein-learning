import { getCatalog, getSections, loadCatalog, sampleQuestion } from '@drtein/data';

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
  await loadCatalog('public');
  const { categories, courses } = getCatalog();
  return { categories, courses: courses.filter(isPublic).map(describe) };
}

/** Resolves to null when no course has this slug. `related` is the rest of the same specialty. */
export async function getCourse(slug) {
  await loadCatalog('public');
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
  await loadCatalog('public');
  const { courses, instructors } = getCatalog();
  return instructors.map((i) => ({ ...i, courses: courses.filter((c) => isPublic(c) && c.instructorId === i.id) }));
}

export const getSampleQuestion = () => sampleQuestion;
/** null when nothing is sold one by one. */
export const priceRange = (courses) => {
  const prices = courses.filter((c) => isPublic(c) && c.access === 'purchase').map((c) => c.price);
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;
};
