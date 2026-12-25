/** Public and portal routes from the project plan. `label` is a translation key. */
export const PLANNED_ROUTES = [
  { path: '/courses', label: 'nav.courses' },
  { path: '/courses/:slug', label: 'nav.courses' },
  { path: '/instructors', label: 'footer.instructors' },
  { path: '/login', label: 'nav.login' },
  { path: '/register', label: 'nav.register' },
  ...['dashboard', 'my-courses', 'course/:id', 'lesson/:id', 'exams', 'results', 'ebooks', 'certificates', 'orders', 'profile', 'settings'].map(
    (page) => ({ path: `/learn/${page}`, label: 'upcoming.portal' }),
  ),
];
