import { call, getState, loadStudent, uploadReceipt } from '@drtein/data';

/**
 * Order life: awaiting (no receipt yet) -> checking -> approved, or rejected and back to checking with
 * a new receipt. The database sets the amount and allows each step.
 */
export const RECEIPT_MAX_MB = 10;

export const openOrderFor = (orders, courseId) => orders.find((o) => o.courseId === courseId && o.status !== 'approved');

/** One open order per course: asking again returns the order that's already there. */
export async function createOrder(courseId, method, code) {
  const id = await call('create_order', { course: courseId, pay_method: method, coupon_code: code });
  await loadStudent();
  return id;
}

export async function submitReceipt(id, { reference, file }) {
  const path = await uploadReceipt(getState().userId, id, file);
  await call('submit_receipt', { order_id: id, transfer_reference: reference, path });
  await loadStudent();
}
