/** What both apps have to agree on about payments. */
export const PAYMENT_METHODS = ['kbzpay', 'wavepay', 'bank'];
export const REJECT_REASONS = ['unclear', 'amount', 'reference', 'missing'];

const receiptKey = (orderId) => `drtein.demo.receipt.${orderId}`;

/** A smaller copy of the photo, kept in this browser so the admin app can show it. */
export async function saveReceipt(orderId, file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  try {
    localStorage.setItem(receiptKey(orderId), canvas.toDataURL('image/jpeg', 0.7));
  } catch {
    // Storage is full or refused. The admin app then says there is no picture.
  }
}

export function readReceipt(orderId) {
  try {
    return localStorage.getItem(receiptKey(orderId));
  } catch {
    return null;
  }
}

export function clearReceipts() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(receiptKey(''))).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Nothing was stored.
  }
}
