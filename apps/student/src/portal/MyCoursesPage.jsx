import { Link } from 'react-router';
import { GraduationCap } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { useDemo } from '../services/demoStore.js';
import CourseProgressList from './CourseProgressList.jsx';
import { Empty, PageHead } from './parts.jsx';

export default function MyCoursesPage() {
  const { t } = useI18n();
  const ids = Object.keys(useDemo((s) => s.enrolled));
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
