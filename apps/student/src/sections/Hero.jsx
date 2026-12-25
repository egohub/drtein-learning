import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import PhotoSlides from '../components/PhotoSlides.jsx';
import CaseQuestion from '../components/CaseQuestion.jsx';
import { getSampleQuestion } from '../services/courseService.js';

const SLIDES = ['group', 'phone', 'lungs'];

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="hero">
      <div className="container-xl hero__grid">
        <div className="hero__copy">
          <h1>{t('hero.title')}</h1>
          <p className="lead-text">{t('hero.lead')}</p>
          <div className="hero__actions">
            <Link to="/courses" className="btn btn-primary">{t('hero.browse')}</Link>
            <Link to="/#pricing" className="btn btn-outline-primary">{t('hero.pricing')}</Link>
          </div>
          <PhotoSlides names={SLIDES} sizes="(min-width: 992px) 55vw, 100vw" />
        </div>
        <CaseQuestion question={getSampleQuestion()} />
      </div>
    </section>
  );
}
