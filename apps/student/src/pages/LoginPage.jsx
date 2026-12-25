import { Link, Navigate, useLocation } from 'react-router';
import { useI18n } from '@drtein/i18n';
import AuthPage, { FormFailure, GoogleButton } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { useForm } from '../hooks/useForm.js';
import { signIn } from '../services/authService.js';
import { useDemo } from '../services/demoStore.js';
import { startSession } from '../services/studentService.js';
import { checkEmail, checkPassword } from '../services/validation.js';

export default function LoginPage() {
  const { t } = useI18n();
  const signedIn = useDemo((s) => s.session);
  const from = useLocation().state?.from ?? '/learn/dashboard';
  const { field, status, failure, formProps } = useForm({
    initial: { email: '', password: '' },
    rules: { email: checkEmail, password: checkPassword },
    send: async (values) => {
      await signIn(values);
      startSession();
    },
  });

  // Also covers signing in: the session starts and this page hands over to where the visitor was going.
  if (signedIn) return <Navigate to={from} replace />;

  return (
    <AuthPage title={t('auth.login.title')} lead={t('auth.login.lead')} photo="phone">
      <div className="auth__demo">
        <p>{t('auth.login.demoNote')}</p>
        <button type="button" className="btn btn-primary" onClick={startSession}>{t('auth.login.demo')}</button>
      </div>
      <GoogleButton />
      <form {...formProps}>
        <p className="auth__sample">{t('auth.sample')}</p>
        <Field {...field('email')} type="email" label={t('auth.email')} autoComplete="email" inputMode="email" />
        <Field {...field('password')} type="password" label={t('auth.password')} autoComplete="current-password" />
        <Link to="/forgot-password" className="auth__forgot">{t('auth.login.forgot')}</Link>
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-outline-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('nav.login')}</button>
      </form>
      <p className="auth__switch">{t('auth.login.noAccount')} <Link to="/register">{t('nav.register')}</Link></p>
    </AuthPage>
  );
}
