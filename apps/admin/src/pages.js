/** Every admin page: its address, its menu group, and the permission it needs (none for the dashboard). */
export const PAGES = [
  { page: '', group: 'home' },
  { page: 'payments', group: 'sales', needs: 'payments' },
  { page: 'orders', group: 'sales', needs: 'payments' },
  { page: 'subscriptions', group: 'sales', needs: 'payments' },
  { page: 'coupons', group: 'sales', needs: 'payments' },
  { page: 'courses', group: 'teaching', needs: 'content' },
  { page: 'lessons', group: 'teaching', needs: 'content' },
  { page: 'ebooks', group: 'teaching', needs: 'content' },
  { page: 'categories', group: 'teaching', needs: 'content' },
  { page: 'instructors', group: 'teaching', needs: 'content' },
  { page: 'questions', group: 'exams', needs: 'content' },
  { page: 'exams', group: 'exams', needs: 'content' },
  { page: 'students', group: 'people', needs: 'students' },
  { page: 'certificates', group: 'people', needs: 'students' },
  { page: 'reports', group: 'manage', needs: 'reports' },
  { page: 'log', group: 'manage', needs: 'reports' },
  { page: 'staff', group: 'manage', needs: 'settings' },
  { page: 'settings', group: 'manage', needs: 'settings' },
];
export const PERMISSIONS = ['payments', 'content', 'students', 'reports', 'settings'];
export const ROLES = ['owner', 'editor', 'finance', 'support'];
