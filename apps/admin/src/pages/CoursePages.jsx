import { Link, useParams } from 'react-router';
import { getLessons, useCatalog } from '@drtein/data';
import { CURVE_NAMES, Curve, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';
import { CONTENT_STATUSES, STATUS_TONES, bothLanguages, useOptions } from '../components/labels.js';

const ACCESS = ['purchase', 'free', 'subscription'];

export function CoursesPage() {
  const { t, pick, formatNumber, formatPrice } = useI18n();
  const { options, records } = useOptions();
  const catalog = useCatalog((c) => c);
  const { courses, categories } = catalog;
  return (
    <ListPage
      page="courses" rows={courses} newTo="/courses/new" rowTo={(c) => `/courses/${c.id}`} searchText={(c) => bothLanguages(c.title)}
      filters={[
        { name: 'category', options: records(categories), matches: (c, v) => c.category === v },
        { name: 'status', options: options('status', CONTENT_STATUSES), matches: (c, v) => c.status === v },
      ]}
      columns={[
        { key: 'title', cell: (c) => pick(c.title) },
        { key: 'category', cell: (c) => pick(categories.find((x) => x.id === c.category).name) },
        { key: 'lessons', end: true, cell: (c) => formatNumber(getLessons(c.id, catalog).length) },
        { key: 'price', end: true, cell: (c) => (c.access === 'purchase' ? formatPrice(c.price) : t(`access.${c.access}`)) },
        { key: 'status', cell: (c) => <Tag tone={STATUS_TONES[c.status]}>{t(`status.${c.status}`)}</Tag> },
      ]}
    />
  );
}

export function CourseEditPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const { options, records } = useOptions();
  const categories = useCatalog((c) => c.categories);
  const instructors = useCatalog((c) => c.instructors);
  return (
    <EditPage
      table="courses"
      lead={id !== 'new' && <Link to={`/lessons?course=${id}`}>{t('courses.toLessons')}</Link>}
      blank={{ access: 'purchase', price: '', status: 'draft', curve: 'ecg', instructorId: instructors[0]?.id }}
      toRecord={(c) => ({ ...c, slug: c.slug.toLowerCase(), price: c.access === 'purchase' ? c.price : 0, tone: c.access === 'free' ? 'light' : 'dark' })}
      fields={[
        { name: 'title', type: 'bilingual' },
        { name: 'summary', type: 'bilingual', long: true },
        { name: 'objectives', type: 'bilingual', long: true, optional: true, hint: 'objectives' },
        { name: 'category', type: 'select', options: records(categories) },
        { name: 'instructorId', type: 'select', options: records(instructors) },
        { name: 'access', type: 'select', options: options('access', ACCESS) },
        { name: 'price', type: 'number', min: 500, max: 10000000, when: (v) => v.access === 'purchase' },
        { name: 'slug', hint: 'slug', rule: (v) => (/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(v) ? null : 'slugFormat') },
        { name: 'status', type: 'select', options: options('status', CONTENT_STATUSES), hint: 'courseStatus' },
        { name: 'curve', type: 'select', options: options('curves', CURVE_NAMES) },
      ]}
    >
      {({ values }) => <div className="curve-preview"><Curve name={values.curve} tone="dark" /></div>}
    </EditPage>
  );
}
