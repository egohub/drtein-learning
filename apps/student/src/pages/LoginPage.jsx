import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import AuthPage, { AuthResult, FormFailure, GoogleButton } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { useForm } from '../hooks/useForm.js';
import { signIn } from '../services/authService.js';
import { checkEmail, checkPassword } from '../services/validation.js';

export default function LoginPage() {
  const { t } = useI18n();
  const { field, status, failure, formProps } = useForm({
    initial: { email: '', password: '' },
    rules: { email: checkEmail, password: checkPassword },
    send: signIn,
  });

  if (status === 'done') {
    return (
      <AuthPage title={t('auth.login.doneTitle')} photo="phone">
        <AuthResult>
          <p>{t('auth.login.doneBody')}</p>
          <Link to="/courses" className="btn btn-primary">{t('hero.browse')}</Link>
        </AuthResult>
      </AuthPage>
    );
  }
  return (
    <AuthPage title={t('auth.login.title')} lead={t('auth.login.lead')} photo="phone">
      <GoogleButton />
      <form {...formProps}>
        <p className="auth__sample">{t('auth.sample')}</p>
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
