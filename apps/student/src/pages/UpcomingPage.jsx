import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import { usePageTitle } from '../hooks/usePageTitle.js';

/** Honest stand-in for routes that are planned but not built, and for unknown addresses. */
export default function UpcomingPage({ label }) {
  const { t } = useI18n();
  const title = label ? t('upcoming.title', { page: t(label) }) : t('upcoming.notFoundTitle');
  usePageTitle(t('meta.title'), title);
  return (
    <section className="section">
      <div className="container-xl upcoming">
        <h1>{title}</h1>
        <p className="lead-text">{label ? t('upcoming.body') : t('upcoming.notFoundBody')}</p>
        <Link to="/" className="btn btn-primary">{t('common.backHome')}</Link>
      </div>
    </section>
  );
}
