import { Lock } from 'lucide-react';
import { Empty, usePageTitle } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

/** Shown in place of a course the student hasn't got. The backend has to refuse it as well. */
export default function NoAccess({ course }) {
  const { t, pick } = useI18n();
  usePageTitle(t('meta.title'), pick(course.title));
  const plan = course.access === 'subscription';
  return <Empty icon={Lock} title={t('myCourses.locked')} body={t(plan ? 'myCourses.lockedPlan' : 'myCourses.lockedBody', { course: pick(course.title) })} to={plan ? '/learn/subscribe' : `/courses/${course.slug}`} action={t(plan ? 'subscribe.start' : 'myCourses.view')} />;
}
