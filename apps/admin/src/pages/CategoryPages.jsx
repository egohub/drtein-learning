import { Link } from 'react-router';
import { ChevronRight, Plus } from 'lucide-react';
import { useCatalog } from '@drtein/demo';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';

const fields = [{ name: 'name', type: 'bilingual' }];

function NameList({ title, rows, base, add, count }) {
  const { t, pick } = useI18n();
  return (
    <section>
      <div className="row-head">
        <h2>{title}</h2>
        <Link to={`${base}/new`}><Plus size={16} aria-hidden="true" />{add}</Link>
      </div>
      <ul className="link-list">
        {rows.map((r) => (
          <li key={r.id}><Link to={`${base}/${r.id}`}><span>{pick(r.name)}</span><small>{t('categories.used', { count: count(r.id) })}</small><ChevronRight size={18} aria-hidden="true" /></Link></li>
        ))}
      </ul>
    </section>
  );
}

export function CategoriesPage() {
  const { t } = useI18n();
  const { categories, topics, courses, questions } = useCatalog((c) => c);
  return (
    <>
      <PageHead title={t('nav.categories')} lead={t('leads.categories')} />
      <div className="two-lists">
        <NameList title={t('categories.courses')} rows={categories} base="/categories" add={t('add.categories')} count={(id) => courses.filter((c) => c.category === id).length} />
        <NameList title={t('categories.topics')} rows={topics} base="/categories/topics" add={t('add.topics')} count={(id) => questions.filter((q) => q.topic === id).length} />
      </div>
    </>
  );
}

export const CategoryEditPage = () => <EditPage table="categories" fields={fields} blank={{}} deletable />;
export const TopicEditPage = () => <EditPage table="topics" page="categories" fields={fields} blank={{}} deletable />;
