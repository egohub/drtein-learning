import { Lock } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { Empty } from './parts.jsx';

/** Shown in place of a course the student hasn't got. The backend has to refuse it as well. */
export default function NoAccess({ course }) {
  const { t, pick } = useI18n();
  usePageTitle(t('meta.title'), pick(course.title));
  return <Empty icon={Lock} title={t('myCourses.locked')} body={t('myCourses.lockedBody', { course: pick(course.title) })} to={`/courses/${course.slug}`} action={t('myCourses.view')} />;
}
