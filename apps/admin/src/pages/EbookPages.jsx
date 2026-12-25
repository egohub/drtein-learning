import { useParams } from 'react-router';
import { useCatalog } from '@drtein/demo';
import { Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';
import { STATUS_TONES, bothLanguages, useOptions } from '../components/labels.js';

export function EbooksPage() {
  const { t, pick } = useI18n();
  const ebooks = useCatalog((c) => c.ebooks);
  const courses = useCatalog((c) => c.courses);
  return (
    <ListPage
      page="ebooks" rows={ebooks} newTo="/ebooks/new" rowTo={(b) => `/ebooks/${b.id}`} searchText={(b) => bothLanguages(b.title)}
      columns={[
        { key: 'title', cell: (b) => pick(b.title) },
        { key: 'course', cell: (b) => pick(courses.find((c) => c.id === b.courseId).title) },
        { key: 'status', cell: (b) => <Tag tone={STATUS_TONES[b.status]}>{t(`status.${b.status}`)}</Tag> },
      ]}
    />
  );
}

export function EbookEditPage() {
  const { options, records } = useOptions();
  const { id } = useParams();
  const { courses, ebooks } = useCatalog((c) => c);
  const hasTables = Boolean(ebooks.find((b) => b.id === id)?.volumes);
  return (
    <EditPage
      table="ebooks" deletable blank={{ status: 'draft' }}
      fields={[
        { name: 'title', type: 'bilingual' },
        { name: 'summary', type: 'bilingual', long: true },
        { name: 'courseId', type: 'select', options: records(courses) },
        { name: 'body', type: 'bilingual', long: true, optional: hasTables, hint: hasTables ? 'bodyWithTables' : 'body' },
        { name: 'status', type: 'select', options: options('status', ['draft', 'available']) },
      ]}
    />
  );
}
