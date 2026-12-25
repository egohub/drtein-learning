import { fail, supabase } from './client.js';

const CODES = {
  user_already_exists: 'emailTaken',
  invalid_credentials: 'credentials', email_not_confirmed: 'emailNotConfirmed', email_address_invalid: 'emailInvalid',
  email_address_not_authorized: 'emailNotOpen', over_email_send_rate_limit: 'tooMany', over_request_rate_limit: 'tooMany',
  weak_password: 'passwordWeak', same_password: 'passwordSame', session_not_found: 'linkExpired', session_expired: 'linkExpired',
};
async function ask(request) {
  const { error } = await request;
  if (error) throw fail(CODES[error.code] ?? 'network');
}
/** Links in emails come back to the student site, whichever app asked for them. */
const page = (path) => `${window.location.origin}${import.meta.env.BASE_URL.replace(/admin\/$/, '')}${path}`;

export const signIn = ({ email, password }) => ask(supabase.auth.signInWithPassword({ email: email.trim(), password }));
/** Ends the sign-in on this device only. */
export const signOut = () => supabase.auth.signOut({ scope: 'local' });
/** Answers the same way when the email already has an account, so the form can't be used to look up members. */
export async function signUp({ name, email, password }) {
  try {
    await ask(supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() }, emailRedirectTo: page('learn/dashboard') } }));
  } catch (error) {
    if (error.code !== 'emailTaken') throw error;
  }
}
export const requestPasswordReset = ({ email }) => ask(supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: page('reset-password') }));
/** Works for someone who came from the link in the email. */
export const setPassword = ({ password }) => ask(supabase.auth.updateUser({ password }));
/** Supabase joins this to an existing account only when both emails are verified. */
export const signInWithGoogle = () => ask(supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: page('learn/dashboard') } }));
