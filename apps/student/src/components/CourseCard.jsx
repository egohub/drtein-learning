import { Curve } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useCourseLabels } from '../hooks/useCourseLabels.js';

export default function CourseCard({ course, category, onPreview }) {
  const { t, pick } = useI18n();
  const { price, access } = useCourseLabels(course);
  return (
    <article className="course-card">
      <div className="course-card__art"><Curve name={course.curve} tone={course.tone} />
        {course.status === 'soon' && <span className="course-card__badge">{t('courses.soon')}</span>}
      </div>
      <div className="course-card__body">
        <p className="course-card__category">{pick(category.name)}</p>
        <h3>
          <button type="button" onClick={() => onPreview(course)}>{pick(course.title)}</button>
        </h3>
        <p className="course-card__summary">{pick(course.summary)}</p>
        {course.lessons && <p className="course-card__meta">{t('courses.lessons', { count: course.lessons })}</p>}
        <div className="course-card__foot">
          <strong>{price}</strong>
          <span>{access}</span>
        </div>
      </div>
    </article>
  );
}
