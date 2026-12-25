import { courses } from '../mocks/courses.js';
import { respond } from './courseService.js';
import { getState, update, withActivity } from './demoStore.js';

/**
 * Order life: awaiting (no receipt yet) -> checking -> approved, or rejected and back to checking with
 * a new receipt. Amounts, status changes and access must be enforced by the backend in Phase 8.
 */
export const PAYMENT_METHODS = ['kbzpay', 'wavepay', 'bank'];
export const RECEIPT_MAX_MB = 5;
const now = () => new Date().toISOString();
const fail = (code) => Object.assign(new Error(code), { code });

export const openOrderFor = (orders, courseId) => orders.find((o) => o.courseId === courseId && o.status !== 'approved');

/** One open order per course: asking again returns the order that's already there. */
export async function createOrder(courseId, method) {
  await respond();
  const existing = openOrderFor(getState().orders, courseId);
  if (existing) return existing.id;
  const course = courses.find((c) => c.id === courseId);
  if (getState().enrolled[courseId] || course?.access !== 'purchase' || course.status !== 'available') throw fail('orderNotAllowed');
  const at = now();
  const id = `DT${at.slice(2, 10).replaceAll('-', '')}-${1001 + getState().orders.length}`;
  update((s) => ({
    orders: [{ id, courseId, amount: course.price, method, status: 'awaiting', history: [{ status: 'awaiting', at }] }, ...s.orders],
    activity: withActivity(s, { type: 'ordered', courseId }),
  }));
  return id;
}

const setStatus = (id, status, fields = {}) =>
  update((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...fields, status, history: [...o.history, { status, at: now() }] } : o)) }));

/** The image itself stays on the device in this sample. Only its file name is kept. */
export async function submitReceipt(id, { reference, fileName }) {
  await respond();
  const key = reference.trim().toUpperCase();
  const { orders } = getState();
  const order = orders.find((o) => o.id === id);
  if (!['awaiting', 'rejected'].includes(order.status)) throw fail('orderNotAllowed');
  if (orders.some((o) => o.id !== id && o.reference === key)) throw fail('referenceUsed');
  setStatus(id, 'checking', { reference: key, fileName });
}

/** Stands in for the admin's decision. Goes away when the admin dashboard exists (Phase 5). */
export function decideOrder(id, approve) {
  const order = getState().orders.find((o) => o.id === id);
  if (order?.status !== 'checking') return; // A second click must not grant or refuse twice.
  setStatus(id, approve ? 'approved' : 'rejected');
  if (!approve) return;
  update((s) => ({
    enrolled: { ...s.enrolled, [order.courseId]: now() },
    activity: withActivity(s, { type: 'approved', courseId: order.courseId }),
  }));
}
