import { createStore } from '@drtein/demo';
import { samplePeople, sampleStaff } from '../mocks/people.js';

/** What only the admin app knows. The sample student and the course catalogue live in @drtein/demo. */
const initial = () => ({
  userId: null,
  staff: sampleStaff,
  /** The owner can do everything, so it isn't listed. */
  permissions: { editor: ['content'], finance: ['payments', 'reports'], support: ['students'] },
  ...samplePeople(),
  log: [],
});

const store = createStore('drtein.demo.admin', initial);
export const getAdmin = store.get;
export const useAdmin = store.use;
export const updateAdmin = store.update;
export const resetAdmin = () => store.update((s) => ({ ...initial(), userId: s.userId }));

export const signIn = (userId) => updateAdmin(() => ({ userId }));
export const signOut = () => updateAdmin(() => ({ userId: null }));

const currentUser = (s) => s.staff.find((m) => m.id === s.userId && m.active) ?? null;
export const useUser = () => useAdmin(currentUser);

const allows = (s, permission) => {
  const user = currentUser(s);
  if (!user) return false;
  return !permission || user.role === 'owner' || (s.permissions[user.role] ?? []).includes(permission);
};
export const useCan = () => {
  const state = useAdmin((s) => s);
  return (permission) => allows(state, permission);
};

export const fail = (code) => Object.assign(new Error(code), { code });

/** Every write starts here. The page hides what a role can't use, but only the backend can enforce it. */
export function requirePermission(permission) {
  if (!allows(getAdmin(), permission)) throw fail('noPermission');
}

/** `target` is a title ({ my, en }) or a plain name. */
export const writeLog = (action, target) =>
  updateAdmin((s) => ({ log: [{ at: new Date().toISOString(), by: s.userId, action, target }, ...s.log].slice(0, 300) }));
