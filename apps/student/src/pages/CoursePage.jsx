import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, ChevronLeft, PlayCircle } from 'lucide-react';
import { Curve } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { CourseGrid, CourseRequestState } from '../components/CourseGrid.jsx';
import { useCourseLabels } from '../hooks/useCourseLabels.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useRequest } from '../hooks/useRequest.js';
import { getCourse } from '../services/courseService.js';
import { useDemo } from '../services/demoStore.js';
import { enrolFree } from '../services/studentService.js';
import NotFoundPage from './NotFoundPage.jsx';

/** What the visitor can do next: open the course, start it for free, buy it, or wait for it. */
function CourseAction({ course }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const signedIn = useDemo((s) => s.session);
  const owned = useDemo((s) => Boolean(s.enrolled[course.id])) && signedIn;
  const { cta, to } = useCourseLabels(course);

  if (course.status === 'soon') return <p className="course-buy__soon">{t('course.soonNote')}</p>;
  if (owned) return <Link to={`/learn/course/${course.id}`} className="btn btn-primary">{t('course.open')}</Link>;
  if (course.access === 'free' && signedIn) {
    const start = () => {
      enrolFree(course.id);
      navigate(`/learn/course/${course.id}`);
    };
    return <button type="button" className="btn btn-primary" onClick={start}>{t('course.startFree')}</button>;
  }
  return (
    <>
      <Link to={to} className="btn btn-primary">{cta}</Link>
      {course.access === 'purchase' && <Link to="/#payment" className="course-buy__how">{t('course.howToPay')}</Link>}
    </>
  );
}

function PurchasePanel({ course }) {
  const { t } = useI18n();
  const { price, access } = useCourseLabels(course);
  return (
    <aside className="course-buy" aria-label={t('course.buyLabel')}>
      <p className="price">{price}</p>
      <p className="price-note">{access}</p>
      <CourseAction course={course} />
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
  return data ? <CourseDetails {...data} /> : <NotFoundPage />;
}
