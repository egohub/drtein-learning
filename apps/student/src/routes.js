import { courses, ebooks, exams, lessons, sections } from '@drtein/data/content';

/**
 * Every address known at build time. The build gives each one its own index.html so a refresh works on
 * GitHub Pages. Orders, results and certificates are made in the browser, so 404.html covers those.
 */
export const STATIC_ROUTES = [
  '/courses', '/instructors', '/login', '/register', '/forgot-password', '/reset-password', '/verify',
  ...courses.map((c) => `/courses/${c.slug}`),
  ...['dashboard', 'my-courses', 'exams', 'results', 'ebooks', 'certificates', 'orders', 'profile', 'settings', 'subscribe'].map((page) => `/learn/${page}`),
  ...sections.map((s) => `/learn/course/${s.courseId}`),
  ...lessons.map((l) => `/learn/lesson/${l.id}`),
  ...exams.map((e) => `/learn/exams/${e.id}`),
  ...ebooks.map((b) => `/learn/ebooks/${b.id}`),
  ...courses.filter((c) => c.access === 'purchase').map((c) => `/learn/orders/new/${c.id}`),
];
