import { Link, Navigate, useLocation } from 'react-router';
import { signIn, useStudent } from '@drtein/data';
import { useForm } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import AuthPage, { FormFailure, GoogleButton } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { checkEmail, checkPassword } from '../services/validation.js';

export default function LoginPage() {
  const { t } = useI18n();
  const signedIn = useStudent((s) => s.session);
  const from = useLocation().state?.from ?? '/learn/dashboard';
  const { field, status, failure, formProps } = useForm({
    initial: { email: '', password: '' },
    rules: { email: checkEmail, password: checkPassword },
    send: signIn,
  });

  // Also covers signing in: the session starts and this page hands over to where the visitor was going.
  if (signedIn) return <Navigate to={from} replace />;

  return (
    <AuthPage title={t('auth.login.title')} lead={t('auth.login.lead')} photo="phone">
      <GoogleButton />
      <form {...formProps}>
        <Field {...field('email')} type="email" label={t('auth.email')} autoComplete="email" inputMode="email" />
        <Field {...field('password')} type="password" label={t('auth.password')} autoComplete="current-password" />
        <Link to="/forgot-password" className="auth__forgot">{t('auth.login.forgot')}</Link>
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('nav.login')}</button>
      </form>
      <p className="auth__switch">{t('auth.login.noAccount')} <Link to="/register">{t('nav.register')}</Link></p>
    </AuthPage>
  );
}
