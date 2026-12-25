import { ORDER_COLUMNS, call, loadCatalog, rows, toOrder } from '@drtein/data';
import { getAdmin, loadLog, loadStaff, refresh, updateAdmin, useAdmin } from './adminStore.js';

export const placedAt = (order) => order.createdAt;
export const decidedAt = (order) => order.history.at(-1).at;

const withStudent = ({ userId, ...row }) => ({ ...row, studentId: userId });
const newest = (order, more) => ({ order, ascending: false, ...more });

/** Students, orders, results and certificates. The database leaves out what the role may not see. */
export async function loadPeople() {
  const [profiles, enrollments, subscriptions, progress, orders, attempts, certificates] = await Promise.all([
    rows('profiles', newest('joined_at')),
    rows('enrollments', { order: ['user_id', 'course_id'] }),
    rows('subscriptions', { order: 'user_id' }),
    rows('course_progress', { order: ['user_id', 'course_id'] }),
    rows('orders', newest('created_at', { select: ORDER_COLUMNS })),
    rows('attempts', newest('submitted_at', { select: 'id, user_id, exam_id, submitted_at, asked, right_ids, percent, passed', filter: (q) => q.not('submitted_at', 'is', null) })),
    rows('certificates', newest('completed_at')),
  ]);
  const byStudent = (list, value) => {
    const found = {};
    for (const r of list) (found[r.userId] ??= {})[r.courseId] = value(r);
    return found;
  };
  const enrolled = byStudent(enrollments.filter((e) => !e.viaPlan), (e) => e.createdAt);
  const viaPlan = byStudent(enrollments.filter((e) => e.viaPlan), (e) => e.createdAt);
  const finished = byStudent(progress, (p) => p.finished);
  const plans = Object.fromEntries(subscriptions.map((s) => [s.userId, s]));
  updateAdmin(() => ({
    students: profiles.map((p) => ({ ...p, enrolled: enrolled[p.id] ?? {}, viaPlan: viaPlan[p.id] ?? {}, progress: finished[p.id] ?? {}, subscription: plans[p.id] ?? null })),
    orders: orders.map(toOrder).map(withStudent),
    attempts: attempts.map(({ rightIds, asked, ...a }) => withStudent({ ...a, items: asked, wrong: asked.filter((id) => !rightIds.includes(id)) })),
    certificates: certificates.map(withStudent),
  }));
}

/** Everything the app shows, or nothing more than the staff list for someone who isn't active staff. */
export async function loadAdmin() {
  await loadStaff();
  const { staff, userId } = getAdmin();
  if (staff.some((m) => m.id === userId && m.active)) await Promise.all([loadCatalog('staff', true), loadPeople(), loadLog()]);
}

export const usePeople = () => useAdmin((s) => s);

/** Other orders that carry the same transaction number. */
export const sameReference = (order, orders) => (order.reference ? orders.filter((o) => o.id !== order.id && o.reference === order.reference) : []);

const change = (name) => async (args) => {
  await call(name, args);
  await refresh(loadPeople);
};
const [decide, suspend, give, remove, extend, end, revoke] = ['decide_order', 'set_suspended', 'give_course', 'remove_course', 'extend_subscription', 'end_subscription', 'set_revoked'].map(change);

/** The database decides an order once only, even if two members of staff press at the same moment. */
export async function decideOrder(id, approve, reason) {
  try {
    await decide({ order_id: id, approve, reject_reason: reason });
  } catch (error) {
    if (error.code === 'alreadyDecided') await refresh(loadPeople);
    throw error;
  }
}
export const setSuspended = (student, stop) => suspend({ student, stop });
export const giveCourse = (student, course) => give({ student, course });
export const removeCourse = (student, course) => remove({ student, course });
export const extendSubscription = (student, plan) => extend({ student, wanted_plan: plan });
export const endSubscription = (student) => end({ student });
/** A cancelled certificate keeps its number, so a check can say that it was cancelled. */
export const setRevoked = (certificate, stop) => revoke({ certificate_number: certificate.number, revoke: stop });
