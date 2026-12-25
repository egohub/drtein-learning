import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useForm, usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import Certificate from '../components/Certificate.jsx';
import Field from '../components/Field.jsx';
import { FormFailure } from '../components/AuthPage.jsx';
import { verifyCertificate } from '../services/certificateService.js';
import { required } from '../services/validation.js';

const rules = { number: required('numberMissing') };

/** Open to everyone, so an employer can check a certificate without an account. */
export default function VerifyPage() {
  const { t } = useI18n();
  usePageTitle(t('meta.title'), t('verify.title'));
  const [params] = useSearchParams();
  const [found, setFound] = useState(null);
  const { field, status, failure, formProps } = useForm({
    initial: { number: params.get('number') ?? '' },
    rules,
    send: async ({ number }) => {
      setFound(null);
      const certificate = await verifyCertificate(number);
      if (!certificate) throw Object.assign(new Error('certificateUnknown'), { code: 'certificateUnknown' });
      if (certificate.revokedAt) throw Object.assign(new Error('certificateRevoked'), { code: 'certificateRevoked' });
      setFound(certificate);
    },
  });
  return (
    <section className="section section--page">
      <div className="container-xl verify">
        <h1>{t('verify.title')}</h1>
        <p className="lead-text">{t('verify.lead')}</p>
        <form {...formProps}>
          <Field {...field('number')} label={t('certificates.number')} placeholder="DT-2026-000000" autoComplete="off" />
          <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('verify.check')}</button>
        </form>
        <FormFailure code={failure} />
        <div role="status">{found && <p className="notice">{t('verify.valid')}</p>}</div>
        {found && <Certificate certificate={found} />}
        <p className="fine-print">{t('verify.sample')}</p>
      </div>
    </section>
  );
}
