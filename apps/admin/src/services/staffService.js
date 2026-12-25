import { resetCatalog, resetDemo, respond } from '@drtein/demo';
import { fail, getAdmin, requirePermission, resetAdmin, updateAdmin, writeLog } from './adminStore.js';

/** There must always be one active owner, or nobody could manage the staff. */
export async function saveStaff(member) {
  requirePermission('settings');
  await respond();
  const { staff } = getAdmin();
  const email = member.email.trim().toLowerCase();
  if (staff.some((m) => m.id !== member.id && m.email === email)) throw fail('emailTaken');
  const saved = { ...member, email, id: member.id ?? `staff-${crypto.randomUUID().slice(0, 8)}` };
  const next = member.id ? staff.map((m) => (m.id === member.id ? saved : m)) : [...staff, saved];
  if (!next.some((m) => m.role === 'owner' && m.active)) throw fail('lastOwner');
  updateAdmin(() => ({ staff: next }));
  writeLog(member.id ? 'staffChanged' : 'staffAdded', member.name);
}

export function togglePermission(role, permission) {
  requirePermission('settings');
  updateAdmin((s) => {
    const has = s.permissions[role].includes(permission);
    return { permissions: { ...s.permissions, [role]: has ? s.permissions[role].filter((p) => p !== permission) : [...s.permissions[role], permission] } };
  });
  writeLog('permissionsChanged');
}

/** Both apps go back to the first state. */
export function resetEverything() {
  requirePermission('settings');
  resetCatalog();
  resetDemo();
  resetAdmin();
}
