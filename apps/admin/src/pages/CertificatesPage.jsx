import { findCourse } from '@drtein/demo';
import { Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { ConfirmButton } from '../components/actions.jsx';
import ListPage from '../components/ListPage.jsx';
import { useOptions } from '../components/labels.js';
import { setRevoked, usePeople } from '../services/peopleService.js';

const statusOf = (c) => (c.revokedAt ? 'cancelled' : 'valid');

export default function CertificatesPage() {
  const { t, pick, formatDate } = useI18n();
  const { options } = useOptions();
  const { certificates } = usePeople();
  return (
    <ListPage
      page="certificates" rows={certificates} rowKey={(c) => c.number} searchText={(c) => `${c.number} ${c.name}`}
      filters={[{ name: 'status', options: options('status', ['valid', 'cancelled']), matches: (c, v) => statusOf(c) === v }]}
      columns={[
        { key: 'number', cell: (c) => c.number },
        { key: 'student', cell: (c) => c.name || t('people.sample') },
        { key: 'course', cell: (c) => pick(findCourse(c.courseId).title) },
        { key: 'date', cell: (c) => formatDate(c.completedAt) },
        { key: 'status', cell: (c) => <Tag tone={c.revokedAt ? 'bad' : 'good'}>{t(`status.${statusOf(c)}`)}</Tag> },
        { key: 'actions', bare: true, cell: (c) => {
          const action = c.revokedAt ? 'restore' : 'cancel';
          return <ConfirmButton className="btn btn-outline-primary btn-sm" label={t(`certificates.${action}`)} title={t(`certificates.${action}Title`, { number: c.number })} body={t(`certificates.${action}Body`)} change={() => setRevoked(c, !c.revokedAt)} done="saved" />;
        } },
      ]}
    />
  );
}
