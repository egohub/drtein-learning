import { call } from '@drtein/data';
import { loadStaff, refresh, updateAdmin } from './adminStore.js';

/** Finds the person by the email they registered with. The database keeps at least one active owner. */
export async function saveStaff({ email, name, role, active }) {
  await call('save_staff', { staff_email: email, staff_name: name, staff_role: role, is_active: active });
  await refresh(loadStaff);
}
/** The box changes at once, and goes back if the change isn't saved. */
export async function setPermission(role, permission, allowed) {
  updateAdmin(({ permissions }) => ({ permissions: { ...permissions, [role]: [...permissions[role].filter((p) => p !== permission), ...(allowed ? [permission] : [])] } }));
  try {
    await call('set_permission', { for_role: role, for_permission: permission, allowed });
  } finally {
    await refresh(loadStaff);
  }
}
