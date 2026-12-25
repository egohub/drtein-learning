import { Link } from 'react-router';
import { useI18n } from '@drtein/i18n';
import { CourseGrid, CourseRequestState } from '../components/CourseGrid.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { listCourses } from '../services/courseService.js';

/** The full modules. The free overviews are one step away, on the courses page. */
export default function FeaturedCourses() {
  const { t } = useI18n();
  const { status, data, retry } = useRequest(listCourses);
  return (
    <section id="courses" className="section section--surface">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('featured.title')}</h2>
          <p>{t('featured.lead')}</p>
        </div>
        <CourseRequestState status={status} retry={retry} />
        {status === 'ready' && <CourseGrid courses={data.courses.filter((c) => c.access === 'purchase')} />}
        <div className="featured__more">
          <Link to="/courses" className="btn btn-outline-primary">{t('featured.all')}</Link>
          <Link to="/courses?price=free" className="btn btn-link">{t('featured.free')}</Link>
        </div>
      </div>
    </section>
  );
}
