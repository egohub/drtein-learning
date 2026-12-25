import { Link } from 'react-router';
import { GraduationCap } from 'lucide-react';
import { accessibleIds, useStudent } from '@drtein/data';
import { Empty, PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import CourseProgressList from './CourseProgressList.jsx';

export default function MyCoursesPage() {
  const { t } = useI18n();
  const ids = accessibleIds(useStudent((s) => s));
  return (
    <>
      <PageHead title={t('portal.nav.my-courses')} lead={t('myCourses.lead')} />
      {ids.length
        ? <CourseProgressList ids={ids} />
        : <Empty icon={GraduationCap} title={t('myCourses.empty')} to="/courses" action={t('hero.browse')} />}
      {ids.length > 0 && <Link to="/courses" className="btn btn-outline-primary page-action">{t('myCourses.more')}</Link>}
    </>
  );
}
