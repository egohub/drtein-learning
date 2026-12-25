import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, ChevronLeft, PlayCircle } from 'lucide-react';
import { hasAccess, isRunning, useStudent } from '@drtein/data';
import { Curve, usePageTitle, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { CourseGrid, CourseRequestState } from '../components/CourseGrid.jsx';
import { FormFailure } from '../components/AuthPage.jsx';
import { useCourseLabels } from '../hooks/useCourseLabels.js';
import { getCourse } from '../services/courseService.js';
import { startCourse } from '../services/studentService.js';
import NotFoundPage from './NotFoundPage.jsx';

/** What the visitor can do next: open the course, start it for free, buy it, or wait for it. */
function CourseAction({ course }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const signedIn = useStudent((s) => s.session);
  const owned = useStudent((s) => hasAccess(s, course.id)) && signedIn;
  const subscribed = useStudent((s) => isRunning(s.subscription)) && signedIn;
  const labels = useCourseLabels(course);
  const { cta, to } = course.access === 'subscription' && signedIn ? { cta: t('subscribe.start'), to: '/learn/subscribe' } : labels;
  const [state, setState] = useState({ sending: false, failure: null });

  if (owned) return <Link to={`/learn/course/${course.id}`} className="btn btn-primary">{t('course.open')}</Link>;
  if (course.status === 'soon') return <p className="course-buy__soon">{t('course.soonNote')}</p>;
  if ((course.access === 'free' && signedIn) || (course.access === 'subscription' && subscribed)) {
    const start = async () => {
      if (state.sending) return;
      setState({ sending: true, failure: null });
      try {
        await startCourse(course);
        navigate(`/learn/course/${course.id}`);
      } catch (error) {
        setState({ sending: false, failure: error.code ?? 'network' });
      }
    };
    return (
      <>
        <button type="button" className="btn btn-primary" onClick={start} aria-disabled={state.sending}>{state.sending ? t('auth.sending') : t(course.access === 'free' ? 'course.startFree' : 'course.start')}</button>
        <FormFailure code={state.failure} />
      </>
    );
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
              {course.objectives?.en && (
                <>
                  <h2>{t('course.objectives')}</h2>
                  <ul className="check-list course-detail__objectives">
                    {pick(course.objectives).split('\n').filter(Boolean).map((o) => <li key={o}><Check size={18} aria-hidden="true" />{o}</li>)}
                  </ul>
                </>
              )}
              <h2>{t('courses.curriculum')}</h2>
              {course.lessons > 0 ? course.sections.map((s) => (
                <div key={s.id}>
                  {course.sections.length > 1 && <h3 className="curriculum__section">{pick(s.title)}</h3>}
                  <ol className="curriculum">
                    {s.lessons.map((l) => <li key={l.id}><PlayCircle size={20} aria-hidden="true" />{pick(l.title)}</li>)}
                  </ol>
                </div>
              )) : <p className="lead-text">{t('course.curriculumPending')}</p>}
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
