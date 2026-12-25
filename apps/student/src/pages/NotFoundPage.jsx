import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t('meta.title'), t('notFound.title'));
  return (
    <section className="section">
      <div className="container-xl not-found">
        <h1>{t('notFound.title')}</h1>
        <p className="lead-text">{t('notFound.body')}</p>
        <Link to="/" className="btn btn-primary">{t('common.backHome')}</Link>
      </div>
    </section>
  );
}
