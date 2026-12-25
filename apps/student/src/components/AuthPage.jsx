import { useEffect, useRef, useState } from 'react';
import { GOOGLE_SIGN_IN, signInWithGoogle } from '@drtein/data';
import { usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import Photo from './Photo.jsx';

/** Shared frame of the account pages: the form, or the result that replaces it, beside a photo. */
export default function AuthPage({ title, lead, photo, children }) {
  const { t } = useI18n();
  usePageTitle(t('meta.title'), title);
  return (
    <section className="section section--page">
      <div className="container-xl auth">
        <div className="auth__main">
          <h1>{title}</h1>
          {lead && <p className="auth__lead">{lead}</p>}
          {children}
        </div>
        <div className="auth__photo"><Photo name={photo} sizes="50vw" /></div>
      </div>
    </section>
  );
}

/** Takes the focus when it replaces a form, so a screen reader reads the outcome. */
export function AuthResult({ children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.focus(); }, []);
  return <div ref={ref} tabIndex={-1} className="auth__result">{children}</div>;
}

export function GoogleButton() {
  const { t } = useI18n();
  const [failure, setFailure] = useState(null);
  if (!GOOGLE_SIGN_IN) return null;
  return (
    <>
      <button type="button" className="btn btn-outline-primary auth__google" onClick={() => signInWithGoogle().catch((error) => setFailure(error.code))}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        {t('auth.google')}
      </button>
      <FormFailure code={failure} />
      <p className="auth__or"><span>{t('auth.or')}</span></p>
    </>
  );
}

export function FormFailure({ code }) {
  const { t } = useI18n();
  return <div role="alert">{code && <p className="auth__failure">{t(`auth.errors.${code}`)}</p>}</div>;
}
