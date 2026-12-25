import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import Photo from '../components/Photo.jsx';
import CaseQuestion from '../components/CaseQuestion.jsx';
import { getSampleQuestion } from '../services/courseService.js';

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="hero">
      <div className="container-xl hero__grid">
        <div className="hero__copy">
          <h1>{t('hero.title')}</h1>
          <p className="lead-text">{t('hero.lead')}</p>
          <div className="hero__actions">
            <Link to="/#courses" className="btn btn-primary">{t('hero.browse')}</Link>
            <Link to="/#pricing" className="btn btn-outline-primary">{t('hero.pricing')}</Link>
          </div>
          <Photo name="group" eager sizes="(min-width: 992px) 55vw, 100vw" />
        </div>
        <CaseQuestion question={getSampleQuestion()} />
      </div>
    </section>
  );
}
