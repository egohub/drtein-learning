import { Logo } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { findCourse } from '../services/studentService.js';

/** Always white, so it prints and shares the same from either theme. */
export default function Certificate({ certificate }) {
  const { t, pick, formatDate } = useI18n();
  return (
    <article className="certificate">
      <Logo />
      <h2>{t('certificates.heading')}</h2>
      <p>{t('certificates.given')}</p>
      <p className="certificate__name">{certificate.name || t('portal.sampleName')}</p>
      <p>{t('certificates.for')}</p>
      <p className="certificate__course">{pick(findCourse(certificate.courseId).title)}</p>
      <dl>
        <div><dt>{t('certificates.date')}</dt><dd>{formatDate(certificate.completedAt)}</dd></div>
        <div><dt>{t('certificates.number')}</dt><dd>{certificate.number}</dd></div>
      </dl>
      <p className="certificate__note">{t('certificates.note')}</p>
    </article>
  );
}
