import { Navigate, useLocation } from 'react-router';
import { signIn, useStudent } from '@drtein/data';
import { Field, LanguageSwitcher, Logo, ThemeToggle, useForm, usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { Failure } from '../components/actions.jsx';

const required = (value) => (value.trim() ? null : 'required');
const FORGOT = `${import.meta.env.BASE_URL.replace(/admin\/$/, '')}forgot-password`;

/** Staff use the same account as on the student site. The owner decides who is staff. */
export default function LoginPage() {
  const { t } = useI18n();
  usePageTitle(t('login.title'), t('login.title'));
  const session = useStudent((s) => s.session);
  const from = useLocation().state?.from ?? '/';
  const { field, status, failure, formProps } = useForm({ initial: { email: '', password: '' }, rules: { email: required, password: required }, send: signIn });
  if (session) return <Navigate to={from} replace />;
  const input = (name) => {
    const { error, ...rest } = field(name);
    return { ...rest, label: t(`fields.${name}`), error: error && t(`errors.${error}`) };
  };
  return (
    <main id="main" tabIndex={-1} className="login">
      <div className="login__head">
        <Logo />
        <div className="site-header__actions"><LanguageSwitcher /><ThemeToggle toDarkLabel={t('common.toDark')} toLightLabel={t('common.toLight')} /></div>
      </div>
      <form className="box" {...formProps}>
        <h1>{t('login.title')}</h1>
        <p>{t('login.lead')}</p>
        <Field {...input('email')} type="email" autoComplete="email" />
        <Field {...input('password')} type="password" autoComplete="current-password" />
        <Failure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{t(status === 'sending' ? 'common.wait' : 'login.enter')}</button>
        <p><a href={FORGOT}>{t('login.forgot')}</a></p>
      </form>
    </main>
  );
}
