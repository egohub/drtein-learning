import { Link } from 'react-router';
import { Curve } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useCourseLabels } from '../hooks/useCourseLabels.js';

export default function CourseCard({ course, headingLevel: Heading = 'h3' }) {
  const { t, pick } = useI18n();
  const { price, access } = useCourseLabels(course);
  return (
    <article className="course-card">
      <div className="course-card__art"><Curve name={course.curve} tone={course.tone} />
        {course.status === 'soon' && <span className="course-card__badge">{t('courses.soon')}</span>}
      </div>
      <div className="course-card__body">
        <p className="course-card__category">{pick(course.categoryName)}</p>
        <Heading className="course-card__title">
          <Link to={`/courses/${course.slug}`}>{pick(course.title)}</Link>
        </Heading>
        <p className="course-card__summary">{pick(course.summary)}</p>
        {course.lessons > 0 && <p className="course-card__meta">{t('courses.lessons', { count: course.lessons })}</p>}
        <div className="course-card__foot">
          <strong>{price}</strong>
          <span>{access}</span>
        </div>
      </div>
    </article>
  );
}
