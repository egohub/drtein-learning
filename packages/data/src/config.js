/**
 * The address and publishable key of the database. Both are meant to be public: what a visitor can read
 * or change is decided by the access rules in supabase/migrations. A secret key must never be put here.
 */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://axwgtlrhfujhntdjapzk.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_ezu1UmIXS0w3NnH0NSwGfw_h48SIhP8';

/** Turn on after Google sign-in is set up in Supabase (Authentication > Providers). */
export const GOOGLE_SIGN_IN = false;
