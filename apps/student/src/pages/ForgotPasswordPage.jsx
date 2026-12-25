import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import AuthPage, { AuthResult, FormFailure } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { useForm } from '../hooks/useForm.js';
import { requestPasswordReset } from '../services/authService.js';
import { checkEmail } from '../services/validation.js';

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const { values, field, status, failure, formProps } = useForm({
    initial: { email: '' },
    rules: { email: checkEmail },
    send: requestPasswordReset,
  });

  if (status === 'done') {
    return (
      <AuthPage title={t('auth.checkEmail')} photo="phone">
        <AuthResult>
          <p>{t('auth.forgot.doneBody', { email: values.email.trim() })}</p>
          <p className="auth__sample">{t('auth.noEmail')}</p>
          <Link to="/login" className="btn btn-primary">{t('auth.forgot.back')}</Link>
        </AuthResult>
      </AuthPage>
    );
  }
  return (
    <AuthPage title={t('auth.forgot.title')} lead={t('auth.forgot.lead')} photo="phone">
      <form {...formProps}>
        <Field {...field('email')} type="email" label={t('auth.email')} autoComplete="email" inputMode="email" />
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('auth.forgot.send')}</button>
      </form>
      <p className="auth__switch"><Link to="/login">{t('auth.forgot.back')}</Link></p>
    </AuthPage>
  );
}
