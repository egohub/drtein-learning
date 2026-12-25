import { fail, run, supabase } from './client.js';

/** What both apps have to agree on about payments. */
export const PAYMENT_METHODS = ['kbzpay', 'wavepay', 'bank'];
export const REJECT_REASONS = ['unclear', 'amount', 'reference', 'missing'];

const BUCKET = 'receipts';
const LONGEST_SIDE = 1600;

/** Redrawn as a smaller JPEG: quicker to send on a phone, and the place the photo was taken isn't included. */
async function shrink(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.8); });
}

/** Puts the photo in the private bucket and returns its path. */
export async function uploadReceipt(userId, orderId, file) {
  const photo = await shrink(file).catch(() => null);
  if (!photo) throw fail('receiptType');
  const path = `${userId}/${orderId}/${crypto.randomUUID()}.jpg`;
  await run(supabase.storage.from(BUCKET).upload(path, photo, { contentType: 'image/jpeg' }));
  return path;
}

/** An address that shows the photo for five minutes. */
export const receiptUrl = async (path) => (await run(supabase.storage.from(BUCKET).createSignedUrl(path, 300))).signedUrl;
