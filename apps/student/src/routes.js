import { courses, lessonsByCourse } from './mocks/courses.js';
import { ebooks } from './mocks/ebooks.js';
import { exams } from './mocks/exams.js';

/**
 * Every address known at build time. The build gives each one its own index.html so a refresh works on
 * GitHub Pages. Orders, results and certificates are made in the browser, so 404.html covers those.
 */
export const STATIC_ROUTES = [
  '/courses', '/instructors', '/login', '/register', '/forgot-password', '/verify',
  ...courses.map((c) => `/courses/${c.slug}`),
  ...['dashboard', 'my-courses', 'exams', 'results', 'ebooks', 'certificates', 'orders', 'profile', 'settings'].map((page) => `/learn/${page}`),
  ...Object.keys(lessonsByCourse).map((id) => `/learn/course/${id}`),
  ...Object.values(lessonsByCourse).flat().map((l) => `/learn/lesson/${l.id}`),
  ...exams.map((e) => `/learn/exams/${e.id}`),
  ...ebooks.map((b) => `/learn/ebooks/${b.id}`),
  ...courses.filter((c) => c.access === 'purchase').map((c) => `/learn/orders/new/${c.id}`),
];
