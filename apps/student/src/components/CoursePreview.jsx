import { Link } from 'react-router';
import { Check } from 'lucide-react';
import { Curve, Dialog } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useCourseLabels } from '../hooks/useCourseLabels.js';

function Details({ course, onClose }) {
  const { t, pick } = useI18n();
  const { price, access, cta, to } = useCourseLabels(course);
  return (
    <>
      <div className="course-preview__art"><Curve name={course.curve} tone={course.tone} /></div>
      <div className="course-preview__body">
        <h2 id="course-preview-title">{pick(course.title)}</h2>
        <p>{pick(course.summary)}</p>
        <p className="course-card__meta">
          <span>{t('courses.lessons', { count: course.lessons })}</span>
          <span>{t('courses.hours', { count: course.hours })}</span>
          <span>{pick(course.instructor)}</span>
        </p>
        <h3>{t('courses.objectives')}</h3>
        <ul className="check-list">
          {course.objectives.map((o) => <li key={o.en}><Check size={18} aria-hidden="true" />{pick(o)}</li>)}
        </ul>
        <h3>{t('courses.curriculum')}</h3>
        <ol className="course-preview__sections">
          {course.sections.map((s) => <li key={s.en}>{pick(s)}</li>)}
        </ol>
      </div>
      <div className="course-preview__foot">
        <div><strong>{price}</strong><span>{access}</span></div>
        <Link to={to} className="btn btn-primary" onClick={onClose}>{cta}</Link>
      </div>
    </>
  );
}

export default function CoursePreview({ course, onClose }) {
  const { t } = useI18n();
  return (
    <Dialog open={Boolean(course)} onClose={onClose} labelledBy="course-preview-title" closeLabel={t('common.close')}>
      {course && <Details course={course} onClose={onClose} />}
    </Dialog>
  );
}
