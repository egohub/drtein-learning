/** Built pages. The build gives each one its own index.html so a refresh works on GitHub Pages. */
export const PUBLIC_ROUTES = ['/courses', '/instructors', '/login', '/register', '/forgot-password'];

/** Student portal pages from the project plan, not built yet. `label` is a translation key. */
export const PLANNED_ROUTES = ['dashboard', 'my-courses', 'course/:id', 'lesson/:id', 'exams', 'results', 'ebooks', 'certificates', 'orders', 'profile', 'settings'].map(
  (page) => ({ path: `/learn/${page}`, label: 'upcoming.portal' }),
);
