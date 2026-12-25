/**
 * Stand-in for Supabase Auth (Phase 8). Nothing typed into the account forms is sent, logged or stored.
 *
 * To see the failure states: sign in as wrong@example.com, or add ?mock=error to the address.
 */
const mode = () => new URLSearchParams(window.location.search).get('mock');
const fail = (code) => Object.assign(new Error(code), { code });

async function respond() {
  await new Promise((resolve) => setTimeout(resolve, mode() === 'slow' ? 5000 : 600));
  if (mode() === 'error') throw fail('network');
}

export async function signIn({ email }) {
  await respond();
  // One message for an unknown email and a wrong password, so the form can't be used to look up members.
  if (email.trim().toLowerCase() === 'wrong@example.com') throw fail('credentials');
}

/** Resolves the same way when the email already has an account; the email sent says so instead of the page. */
export const signUp = () => respond();
export const requestPasswordReset = () => respond();
