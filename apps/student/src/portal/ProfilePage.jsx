import { useStudent } from '@drtein/data';
import { PageHead, useForm } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { saveName } from '../services/studentService.js';
import { checkName } from '../services/validation.js';

export default function ProfilePage() {
  const { t } = useI18n();
  const name = useStudent((s) => s.name);
  const email = useStudent((s) => s.email);
  const { values, field, status, failure, formProps } = useForm({
    initial: { name: name },
    rules: { name: checkName },
    send: (form) => saveName(form.name),
  });
  const saved = status === 'done' && values.name.trim() === name;
  return (
    <>
      <PageHead title={t('portal.nav.profile')} />
      <form {...formProps} className="box profile">
        <Field {...field('name')} label={t('auth.name')} hint={t('auth.nameHint')} autoComplete="name" />
        <Field label={t('auth.email')} name="email" type="email" value={email} readOnly hint={t('profile.emailHint')} />
        <FormFailure code={failure} />
        <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('profile.save')}</button>
        <p role="status" className="profile__saved">{saved && t('profile.saved')}</p>
      </form>
    </>
  );
}
