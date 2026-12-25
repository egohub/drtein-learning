/** Add ?mock=error or ?mock=slow to the address to see the error and loading states. */
const mode = () => new URLSearchParams(window.location.search).get('mock');
let failedOnce = false;

/** Stands in for the network. */
export async function respond() {
  await new Promise((resolve) => setTimeout(resolve, mode() === 'slow' ? 5000 : 350));
  if (mode() === 'error' && !failedOnce) {
    failedOnce = true; // The retry succeeds, so the recovery path can be tried too.
    throw new Error('Mock failure');
  }
}
