import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { Check, ChevronLeft, PlayCircle } from 'lucide-react';
import { Curve } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { CourseGrid, CourseRequestState } from '../components/CourseGrid.jsx';
import { useCourseLabels } from '../hooks/useCourseLabels.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useRequest } from '../hooks/useRequest.js';
import { getCourse } from '../services/courseService.js';
import UpcomingPage from './UpcomingPage.jsx';

function PurchasePanel({ course }) {
  const { t } = useI18n();
  const { price, access, cta, to } = useCourseLabels(course);
  return (
    <aside className="course-buy" aria-label={t('course.buyLabel')}>
      <p className="price">{price}</p>
      <p className="price-note">{access}</p>
      {course.status === 'soon'
        ? <p className="course-buy__soon">{t('course.soonNote')}</p>
        : <Link to={to} className="btn btn-primary">{cta}</Link>}
      <ul className="check-list">
        {t(`course.points.${course.access}`).map((point) => <li key={point}><Check size={18} aria-hidden="true" />{point}</li>)}
      </ul>
    </aside>
  );
}

function CourseDetails({ course, instructor, related }) {
  const { t, pick } = useI18n();
  usePageTitle(t('meta.title'), pick(course.title));
  return (
    <>
      <section className="section section--page">
        <div className="container-xl">
          <Link to="/courses" className="back-link"><ChevronLeft size={18} aria-hidden="true" />{t('course.back')}</Link>
          <div className="course-detail">
            <div className="course-detail__head">
              <p className="course-card__category">{pick(course.categoryName)}</p>
              <h1>{pick(course.title)}</h1>
              <p className="lead-text">{pick(course.summary)}</p>
              {instructor && <p className="course-detail__by">{t('course.taughtBy')} <Link to="/instructors">{pick(instructor.name)}</Link></p>}
            </div>
            <PurchasePanel course={course} />
            <div className="course-detail__body">
              <div className="course-detail__art"><Curve name={course.curve} tone={course.tone} /></div>
              <h2>{t('courses.curriculum')}</h2>
              {course.sections ? (
                <ol className="curriculum">
                  {course.sections.map((s) => <li key={s.en}><PlayCircle size={20} aria-hidden="true" />{pick(s)}</li>)}
                </ol>
              ) : <p className="lead-text">{t('course.curriculumPending')}</p>}
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section--surface">
          <div className="container-xl">
            <h2 className="course-related__title">{t('course.related', { specialty: pick(course.categoryName) })}</h2>
            <CourseGrid courses={related} />
          </div>
        </section>
      )}
    </>
  );
}

export default function CoursePage() {
  const { slug } = useParams();
  const { status, data, retry } = useRequest(useCallback(() => getCourse(slug), [slug]));
  if (status !== 'ready') {
    return (
      <section className="section section--page">
        <div className="container-xl"><CourseRequestState status={status} retry={retry} /></div>
      </section>
    );
  }
  return data ? <CourseDetails {...data} /> : <UpcomingPage />;
}
