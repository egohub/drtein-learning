import { couponProblem, discounted, findCourse, getCatalog, getState, respond, saveReceipt, update, withActivity } from '@drtein/demo';

/**
 * Order life: awaiting (no receipt yet) -> checking -> approved, or rejected and back to checking with
 * a new receipt. Amounts, status changes and access must be enforced by the backend in Phase 8.
 */
export const RECEIPT_MAX_MB = 5;
const now = () => new Date().toISOString();
const fail = (code) => Object.assign(new Error(code), { code });

export const openOrderFor = (orders, courseId) => orders.find((o) => o.courseId === courseId && o.status !== 'approved');

const findCoupon = (code) => getCatalog().coupons.find((c) => c.code === code.trim().toUpperCase());

/** One open order per course: asking again returns the order that's already there. */
export async function createOrder(courseId, method, code) {
  await respond();
  const existing = openOrderFor(getState().orders, courseId);
  if (existing) return existing.id;
  const course = findCourse(courseId);
  if (getState().enrolled[courseId] || course?.access !== 'purchase' || course.status !== 'available') throw fail('orderNotAllowed');
  const coupon = code.trim() ? findCoupon(code) : null;
  const problem = code.trim() && couponProblem(coupon, course);
  if (problem) throw fail(problem);
  const at = now();
  const id = `DT${at.slice(2, 10).replaceAll('-', '')}-${1001 + getState().orders.length}`;
  update((s) => ({
    orders: [{ id, courseId, amount: coupon ? discounted(course.price, coupon) : course.price, coupon: coupon?.code, method, status: 'awaiting', history: [{ status: 'awaiting', at }] }, ...s.orders],
    activity: withActivity(s, { type: 'ordered', courseId }),
  }));
  return id;
}

const setStatus = (id, status, fields = {}) =>
  update((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...fields, status, history: [...o.history, { status, at: now() }] } : o)) }));

/** The picture stays in this browser, where the admin sample can show it. */
export async function submitReceipt(id, { reference, file }) {
  await respond();
  const key = reference.trim().toUpperCase();
  const { orders } = getState();
  const order = orders.find((o) => o.id === id);
  if (!['awaiting', 'rejected'].includes(order.status)) throw fail('orderNotAllowed');
  if (orders.some((o) => o.id !== id && o.reference === key)) throw fail('referenceUsed');
  await saveReceipt(id, file).catch(() => { throw fail('receiptType'); });
  setStatus(id, 'checking', { reference: key, fileName: file.name });
}
