import { createStore, getState, loadCatalog, rows, run, supabase } from '@drtein/data';

/** What only the admin app loads. The course catalogue lives in @drtein/data. */
const initial = () => ({ userId: null, staff: [], permissions: { editor: [], finance: [], support: [] }, students: [], orders: [], attempts: [], certificates: [], log: [] });

const store = createStore(initial);
export const getAdmin = store.get;
export const useAdmin = store.use;
export const updateAdmin = store.update;

// Nothing of one person's work stays on the page for the next.
supabase.auth.onAuthStateChange((event, session) => {
  if (getAdmin().userId && getAdmin().userId !== session?.user.id) store.update(initial);
});

const currentUser = (s) => s.staff.find((m) => m.id === s.userId && m.active) ?? null;
/** The signed-in member of staff, or null for anyone else. */
export const useUser = () => useAdmin(currentUser);

/** Hides what a role can't use. The database enforces the same rules on every read and write. */
export const useCan = () => {
  const { permissions } = useAdmin((s) => s);
  const user = useUser();
  return (permission) => Boolean(user) && (!permission || user.role === 'owner' || permissions[user.role].includes(permission));
};

export async function loadStaff() {
  const { userId } = getState();
  const [staff, granted] = await Promise.all([rows('staff', { select: '*, profiles(email)', order: 'name' }), run(supabase.from('role_permissions').select())]);
  updateAdmin(() => ({
    userId,
    staff: staff.map(({ userId: id, profiles, ...member }) => ({ ...member, id, email: profiles?.email ?? '' })),
    permissions: Object.fromEntries(['editor', 'finance', 'support'].map((role) => [role, granted.filter((g) => g.role === role).map((g) => g.permission)])),
  }));
}
export async function loadLog() {
  const log = await run(supabase.from('audit_log').select('id, at, by:by_name, action, target').order('id', { ascending: false }).limit(300));
  updateAdmin(() => ({ log }));
}

/** Shows a saved change. If only this part fails, the change is still saved, and the next refresh shows it. */
export const refresh = (...loads) => Promise.all([...loads, loadLog].map((load) => load())).catch(() => {});
export const refreshCatalog = () => loadCatalog('staff', true);
