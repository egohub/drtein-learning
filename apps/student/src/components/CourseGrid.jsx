import { CloudOff } from 'lucide-react';
import { StatusMessage } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import CourseCard from './CourseCard.jsx';

export function CourseGrid({ courses, headingLevel }) {
  return (
    <div className="course-grid">
      {courses.map((c) => <CourseCard key={c.id} course={c} headingLevel={headingLevel} />)}
    </div>
  );
}

/** Loading and error states for anything that waits on the course service. */
export function CourseRequestState({ status, retry }) {
  const { t } = useI18n();
  if (status === 'loading') {
    return (
      <div className="course-grid" role="status" aria-label={t('courses.loading')}>
        {[1, 2, 3].map((n) => <div key={n} className="course-card course-card--loading" />)}
      </div>
    );
  }
  if (status === 'error') {
    return <StatusMessage role="alert" icon={CloudOff} title={t('courses.errorTitle')} body={t('courses.errorBody')} actionLabel={t('common.retry')} onAction={retry} />;
  }
  return null;
}
