import { Link, useParams } from 'react-router';
import { Printer } from 'lucide-react';
import { useStudent } from '@drtein/data';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import Certificate from '../components/Certificate.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export default function CertificatePage() {
  const { t } = useI18n();
  const { number } = useParams();
  const certificate = useStudent((s) => s.certificates.find((c) => c.number === number));
  if (!certificate) return <NotFoundPage />;
  return (
    <>
      <PageHead title={t('myCourses.certificate')} back={{ to: '/learn/certificates', label: t('portal.nav.certificates') }} />
      {certificate.revokedAt && <p className="notice">{t('certificates.revokedNote')}</p>}
      {!certificate.revokedAt && <Certificate certificate={certificate} />}
      <div className="certificate-actions" hidden={Boolean(certificate.revokedAt)}>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={18} aria-hidden="true" />{t('certificates.print')}</button>
        <Link to={`/verify?number=${number}`} className="btn btn-outline-primary">{t('verify.title')}</Link>
      </div>
    </>
  );
}
