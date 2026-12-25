import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import AuthPage, { AuthResult, FormFailure, GoogleButton } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { useForm } from '../hooks/useForm.js';
import { signUp } from '../services/authService.js';
import { PASSWORD_MIN, checkEmail, checkName, checkNewPassword } from '../services/validation.js';

export default function RegisterPage() {
  const { t } = useI18n();
  const { values, field, status, failure, formProps } = useForm({
    initial: { name: '', email: '', password: '' },
    rules: { name: checkName, email: checkEmail, password: checkNewPassword },
    send: signUp,
  });

  if (status === 'done') {
    return (
      <AuthPage title={t('auth.checkEmail')} photo="group">
        <AuthResult>
          <p>{t('auth.register.doneBody', { email: values.email.trim() })}</p>
          <p>{t('auth.register.existing')}</p>
          <p className="auth__sample">{t('auth.noEmail')}</p>
          <Link to="/courses" className="btn btn-primary">{t('hero.browse')}</Link>
        </AuthResult>
      </AuthPage>
    );
  }
  return (
    <AuthPage title={t('auth.register.title')} lead={t('auth.register.lead')} photo="group">
      <GoogleButton />
      <form {...formProps}>
        <p className="auth__sample">{t('auth.sample')}</p>
        <Field {...field('name')} label={t('auth.name')} hint={t('auth.nameHint')} autoComplete="name" />
        <Field {...field('email')} type="email" label={t('auth.email')} autoComplete="email" inputMode="email" />
        <Field {...field('password')} type="password" label={t('auth.password')} hint={t('auth.passwordHint', { count: PASSWORD_MIN })} autoComplete="new-password" />
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('nav.register')}</button>
      </form>
      <p className="auth__switch">{t('auth.register.haveAccount')} <Link to="/login">{t('nav.login')}</Link></p>
    </AuthPage>
  );
}
