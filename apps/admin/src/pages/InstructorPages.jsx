import { useCatalog } from '@drtein/demo';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';

export function InstructorsPage() {
  const { t, pick, formatNumber } = useI18n();
  const { instructors, courses } = useCatalog((c) => c);
  return (
    <ListPage
      page="instructors" rows={instructors} newTo="/instructors/new" rowTo={(i) => `/instructors/${i.id}`}
      columns={[
        { key: 'name', cell: (i) => pick(i.name) },
        { key: 'degrees', cell: (i) => i.degrees || t('instructors.missing') },
        { key: 'bio', cell: (i) => (i.bio ? t('instructors.written') : t('instructors.missing')) },
        { key: 'courses', end: true, cell: (i) => formatNumber(courses.filter((c) => c.instructorId === i.id).length) },
      ]}
    />
  );
}

export const InstructorEditPage = () => (
  <EditPage
    table="instructors" deletable blank={{}}
    fields={[
      { name: 'name', type: 'bilingual' },
      { name: 'degrees', optional: true, hint: 'degrees' },
      { name: 'bio', type: 'bilingual', long: true, optional: true },
    ]}
  />
);
