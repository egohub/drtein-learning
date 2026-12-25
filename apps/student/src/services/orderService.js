import { call, getState, loadStudent, uploadReceipt } from '@drtein/data';

/**
 * Order life: awaiting (no receipt yet) -> checking -> approved, or rejected and back to checking with
 * a new receipt. The database sets the amount and allows each step.
 */
export const RECEIPT_MAX_MB = 10;

export const PLANS = ['monthly', 'yearly'];

export const openPlanOrder = (orders) => orders.find((o) => o.plan && o.status !== 'approved');
/** A subscription is sold once it has prices and a course to open. */
export const subscriptionsOpen = ({ plans, courses }) => Boolean(plans) && courses.some((c) => c.access === 'subscription' && c.status === 'available');

export const openOrderFor = (orders, courseId) => orders.find((o) => o.courseId === courseId && o.status !== 'approved');

/** One open order per course: asking again returns the order that's already there. */
export async function createOrder(courseId, method, code) {
  const id = await call('create_order', { course: courseId, pay_method: method, coupon_code: code });
  await loadStudent();
  return id;
}

/** Until a receipt is sent, asking again changes the plan or method of the same order. */
export async function createPlanOrder(plan, method) {
  const id = await call('create_plan_order', { wanted_plan: plan, pay_method: method });
  await loadStudent();
  return id;
}

export async function submitReceipt(id, { reference, file }) {
  const path = await uploadReceipt(getState().userId, id, file);
  await call('submit_receipt', { order_id: id, transfer_reference: reference, path });
  await loadStudent();
}
