import { Link } from 'react-router';
import { BookOpen, ChevronRight } from 'lucide-react';
import { hasAccess, useStudent } from '@drtein/data';
import { Empty, PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { getEbooks } from '../services/studentService.js';

export default function EbooksPage() {
  const { t, pick } = useI18n();
  const state = useStudent((s) => s);
  const mine = getEbooks().filter((b) => hasAccess(state, b.courseId));
  return (
    <>
      <PageHead title={t('portal.nav.ebooks')} lead={t('ebooks.lead')} />
      {mine.length === 0 && <Empty icon={BookOpen} title={t('ebooks.empty')} to="/courses" action={t('hero.browse')} />}
      <ul className="link-list">
        {mine.map((b) => (
          <li key={b.id}><Link to={`/learn/ebooks/${b.id}`}><BookOpen size={20} aria-hidden="true" /><span>{pick(b.title)}<br /><small>{pick(b.summary)}</small></span><ChevronRight size={18} aria-hidden="true" /></Link></li>
        ))}
      </ul>
    </>
  );
}
