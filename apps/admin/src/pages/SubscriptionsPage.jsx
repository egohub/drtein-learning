import { isRunning, useCatalog } from '@drtein/demo';
import { PageHead, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import DataTable from '../components/DataTable.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { notify } from '../components/Toast.jsx';
import { STATUS_TONES, usePersonName } from '../components/labels.js';
import { useCan } from '../services/adminStore.js';
import { savePlans } from '../services/contentService.js';
import { usePeople } from '../services/peopleService.js';
import SubscriptionActions from '../components/SubscriptionActions.jsx';

const price = { type: 'number', min: 1000, max: 10000000 };
const fields = [
  { name: 'monthly', ...price },
  { name: 'yearly', ...price, hint: 'yearly', rule: (value, all) => (Number(value) < Number(all.monthly) * 12 ? null : 'yearlyTooHigh') },
];

export default function SubscriptionsPage() {
  const { t, formatDate } = useI18n();
  const plans = useCatalog((c) => c.plans);
  const can = useCan();
  const nameOf = usePersonName();
  const subscribers = usePeople().students.filter((s) => s.subscription);
  const save = async ({ monthly, yearly }) => {
    await savePlans({ monthly, yearly });
    notify('saved');
  };
  return (
    <>
      <PageHead title={t('nav.subscriptions')} lead={t('leads.subscriptions')} />
      <section className="box">
        <h2>{t('subscriptions.prices')}</h2>
        {!plans && <p>{t('subscriptions.undecided')}</p>}
        <RecordForm fields={fields} initial={plans ?? {}} onSave={save} />
      </section>
      <h2>{t('subscriptions.people')}</h2>
      {subscribers.length === 0 ? <p className="muted">{t(can('students') ? 'subscriptions.empty' : 'subscriptions.emptyShort')}</p> : (
        <DataTable
          label={t('subscriptions.people')} rows={subscribers} rowTo={can('students') ? (s) => `/students/${s.id}` : undefined}
          columns={[
            { key: 'student', cell: nameOf },
            { key: 'plan', cell: (s) => t(`plans.${s.subscription.plan}`) },
            { key: 'ends', cell: (s) => formatDate(s.subscription.endsAt) },
            { key: 'status', cell: (s) => { const status = isRunning(s.subscription) ? 'active' : 'expired'; return <Tag tone={STATUS_TONES[status]}>{t(`status.${status}`)}</Tag>; } },
            { key: 'actions', bare: true, cell: (s) => <SubscriptionActions student={s} /> },
          ]}
        />
      )}
    </>
  );
}
