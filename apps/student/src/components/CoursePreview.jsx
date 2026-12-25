import { Link } from 'react-router';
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
        {course.sections && (
          <>
            <h3>{t('courses.curriculum')}</h3>
            <ul className="course-preview__sections">
              {course.sections.map((s) => <li key={s.en}>{pick(s)}</li>)}
            </ul>
          </>
        )}
      </div>
      <div className="course-preview__foot">
        <div><strong>{price}</strong><span>{access}</span></div>
        {course.status === 'soon'
          ? <p className="course-preview__soon">{t('courses.soonNote')}</p>
          : <Link to={to} className="btn btn-primary" onClick={onClose}>{cta}</Link>}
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
