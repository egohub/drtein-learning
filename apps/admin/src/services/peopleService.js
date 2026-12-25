import { useMemo } from 'react';
import { findCourse, getState, lessonsDone, respond, update, updateCatalog, useCatalog, useDemo, withActivity } from '@drtein/demo';
import { fail, getAdmin, requirePermission, updateAdmin, useAdmin, writeLog } from './adminStore.js';

/** The student whose data the student site keeps in this browser. The others are made up. */
export const LIVE = 'live';
const LIVE_EMAIL = 'sample.student@example.com';

const byNewest = (list, date) => list.sort((a, b) => new Date(date(b)) - new Date(date(a)));
export const placedAt = (order) => order.history[0].at;
export const decidedAt = (order) => order.history.at(-1).at;

function mergePeople(admin, live) {
  const progress = Object.fromEntries([...Object.keys(live.enrolled), ...Object.keys(live.viaPlan)].map((id) => [id, lessonsDone(id, live.done)]));
  const { name, suspended, enrolled, viaPlan, subscription } = live;
  const joinedAt = live.activity.at(-1)?.at ?? new Date().toISOString();
  const mine = (list) => list.map((r) => ({ ...r, studentId: LIVE }));
  return {
    students: byNewest([{ id: LIVE, name, email: LIVE_EMAIL, joinedAt, suspended, enrolled, viaPlan, subscription, progress }, ...admin.students], (s) => s.joinedAt),
    orders: byNewest([...mine(live.orders), ...admin.orders], placedAt),
    attempts: byNewest([
      ...mine(live.attempts).map((a) => ({ ...a, items: a.items.map((i) => i.id), wrong: a.items.map((i) => i.id).filter((id) => !a.right.includes(id)) })),
      ...admin.attempts,
    ], (a) => a.submittedAt),
    certificates: byNewest([...mine(live.certificates), ...admin.certificates], (c) => c.completedAt),
  };
}

export function usePeople() {
  const admin = useAdmin((s) => s);
  const live = useDemo((s) => s);
  const lessons = useCatalog((c) => c.lessons);
  // The lesson list decides how many of the finished lessons still count.
  return useMemo(() => mergePeople(admin, live), [admin, live, lessons]);
}

const nameOf = (id) => (id === LIVE ? getState().name || LIVE_EMAIL : getAdmin().students.find((s) => s.id === id)?.name);
const allOrders = () => mergePeople(getAdmin(), getState()).orders;

/** Writes to whichever store holds the student's rows. `change` gets the student and returns new fields. */
function patchStudent(id, change) {
  if (id === LIVE) update(change);
  else updateAdmin((s) => ({ students: s.students.map((p) => (p.id === id ? { ...p, ...change(p) } : p)) }));
}

/** Other orders that carry the same transaction number. */
export const sameReference = (order, orders) => (order.reference ? orders.filter((o) => o.id !== order.id && o.reference === order.reference) : []);

/**
 * Approves or rejects one receipt. The state is read again after the wait, so a second click or a second
 * member of staff can't decide an order twice. The backend has to do this in one transaction.
 */
export async function decideOrder(id, approve, reason) {
  requirePermission('payments');
  await respond();
  const orders = allOrders();
  const order = orders.find((o) => o.id === id);
  if (order?.status !== 'checking') throw fail('alreadyDecided');
  const student = mergePeople(getAdmin(), getState()).students.find((s) => s.id === order.studentId);
  if (approve && sameReference(order, orders).some((o) => o.status === 'approved')) throw fail('referenceUsed');
  if (approve && student.enrolled[order.courseId]) throw fail('alreadyOwned');

  const status = approve ? 'approved' : 'rejected';
  const at = new Date().toISOString();
  const decide = (o) => (o.id === id ? { ...o, status, reason: approve ? undefined : reason, history: [...o.history, { status, at, by: getAdmin().userId }] } : o);
  if (order.studentId === LIVE) update((s) => ({ orders: s.orders.map(decide) }));
  else updateAdmin((s) => ({ orders: s.orders.map(decide) }));
  if (approve) {
    patchStudent(order.studentId, (s) => ({
      enrolled: { ...s.enrolled, [order.courseId]: at },
      ...(order.studentId === LIVE ? { activity: withActivity(s, { type: 'approved', courseId: order.courseId }) } : {}),
    }));
    if (order.coupon) updateCatalog((c) => ({ coupons: c.coupons.map((k) => (k.code === order.coupon ? { ...k, used: k.used + 1 } : k)) }));
  }
  writeLog(status, id);
}

export async function setSuspended(id, suspended) {
  requirePermission('students');
  await respond();
  patchStudent(id, () => ({ suspended }));
  writeLog(suspended ? 'suspended' : 'reopened', nameOf(id));
}

export async function giveCourse(id, courseId) {
  requirePermission('students');
  await respond();
  patchStudent(id, (s) => ({ enrolled: { ...s.enrolled, [courseId]: new Date().toISOString() } }));
  writeLog('accessGiven', `${nameOf(id)}, ${findCourse(courseId).title.en}`);
}

export async function removeCourse(id, courseId) {
  requirePermission('students');
  await respond();
  patchStudent(id, (s) => {
    const { [courseId]: _, ...enrolled } = s.enrolled;
    return { enrolled };
  });
  writeLog('accessRemoved', `${nameOf(id)}, ${findCourse(courseId).title.en}`);
}

/** Adds a month or a year, after the time that's left if the subscription is still running. */
export async function extendSubscription(id, plan) {
  requirePermission('payments');
  await respond();
  patchStudent(id, ({ subscription }) => {
    const now = new Date();
    const running = subscription && new Date(subscription.endsAt) > now;
    const ends = running ? new Date(subscription.endsAt) : now;
    const day = ends.getDate();
    ends.setMonth(ends.getMonth() + (plan === 'yearly' ? 12 : 1));
    if (ends.getDate() !== day) ends.setDate(0); // 31 January plus a month is the end of February.
    return { subscription: { plan, startedAt: running ? subscription.startedAt : new Date().toISOString(), endsAt: ends.toISOString() } };
  });
  writeLog('subscriptionExtended', nameOf(id));
}

export async function endSubscription(id) {
  requirePermission('payments');
  await respond();
  patchStudent(id, (s) => ({ subscription: { ...s.subscription, endsAt: new Date().toISOString() } }));
  writeLog('subscriptionEnded', nameOf(id));
}

/** A cancelled certificate keeps its number, so a check can say that it was cancelled. */
export async function setRevoked(certificate, revoked) {
  requirePermission('students');
  await respond();
  const change = (list) => list.map((c) => (c.number === certificate.number ? { ...c, revokedAt: revoked ? new Date().toISOString() : undefined } : c));
  if (certificate.studentId === LIVE) update((s) => ({ certificates: change(s.certificates) }));
  else updateAdmin((s) => ({ certificates: change(s.certificates) }));
  writeLog(revoked ? 'certificateCancelled' : 'certificateRestored', certificate.number);
}
