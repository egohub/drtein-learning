import { Link } from 'react-router';
import { setPassword, useStudent } from '@drtein/data';
import { useForm } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import AuthPage, { AuthResult, FormFailure } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { PASSWORD_MIN, checkNewPassword } from '../services/validation.js';

/** Where the link in the reset email leads. The link signs the person in, so without a session it has expired. */
export default function ResetPasswordPage() {
  const { t } = useI18n();
  const session = useStudent((s) => s.session);
  const { field, status, failure, formProps } = useForm({
    initial: { password: '' },
    rules: { password: checkNewPassword },
    send: setPassword,
  });

  if (session === undefined) return <AuthPage title={t('auth.reset.title')} photo="phone"><p role="status">{t('auth.sending')}</p></AuthPage>;
  if (!session || status === 'done') {
    const done = status === 'done';
    return (
      <AuthPage title={t(done ? 'auth.reset.doneTitle' : 'auth.reset.expiredTitle')} photo="phone">
        <AuthResult>
          <p>{t(done ? 'auth.reset.doneBody' : 'auth.reset.expiredBody')}</p>
          <Link to={done ? '/learn/dashboard' : '/forgot-password'} className="btn btn-primary">{t(done ? 'nav.portal' : 'auth.forgot.send')}</Link>
        </AuthResult>
      </AuthPage>
    );
  }
  return (
    <AuthPage title={t('auth.reset.title')} photo="phone">
      <form {...formProps}>
        <Field {...field('password')} type="password" label={t('auth.reset.password')} hint={t('auth.passwordHint', { count: PASSWORD_MIN })} autoComplete="new-password" />
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('auth.reset.save')}</button>
      </form>
    </AuthPage>
  );
}
