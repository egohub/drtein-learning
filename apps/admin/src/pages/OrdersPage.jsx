import { CircleCheck } from 'lucide-react';
import { PAYMENT_METHODS } from '@drtein/data';
import { Empty, PageHead, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import ListPage from '../components/ListPage.jsx';
import OrderLinks from '../components/OrderLinks.jsx';
import { STATUS_TONES, useOptions, personName, useSoldTitle } from '../components/labels.js';
import { placedAt, usePeople } from '../services/peopleService.js';

export function OrdersPage() {
  const { t, formatPrice, formatDate } = useI18n();
  const soldTitle = useSoldTitle();
  const { orders, students } = usePeople();
  const { options } = useOptions();
  const person = (o) => personName(students.find((s) => s.id === o.studentId));
  return (
    <ListPage
      page="orders" rows={orders} rowTo={(o) => `/orders/${o.id}`}
      searchText={(o) => `${o.id} ${person(o)} ${o.reference ?? ''}`}
      filters={[
        { name: 'status', options: options('status', ['awaiting', 'checking', 'approved', 'rejected']), matches: (o, v) => o.status === v },
        { name: 'item', options: options('items', ['course', 'plan']), matches: (o, v) => (v === 'plan') === Boolean(o.plan) },
        { name: 'method', options: options('methods', PAYMENT_METHODS), matches: (o, v) => o.method === v },
      ]}
      columns={[
        { key: 'order', cell: (o) => o.id },
        { key: 'student', cell: person },
        { key: 'item', cell: (o) => soldTitle(o) },
        { key: 'method', cell: (o) => t(`methods.${o.method}`) },
        { key: 'date', cell: (o) => formatDate(placedAt(o)) },
        { key: 'amount', end: true, cell: (o) => formatPrice(o.amount) },
        { key: 'status', cell: (o) => <Tag tone={STATUS_TONES[o.status]}>{t(`status.${o.status}`)}</Tag> },
      ]}
    />
  );
}

/** Only what's waiting for a decision, longest wait first. */
export function PaymentsPage() {
  const { t } = useI18n();
  const waiting = usePeople().orders.filter((o) => o.status === 'checking').reverse();
  return (
    <>
      <PageHead title={t('nav.payments')} lead={t('leads.payments')} />
      {waiting.length ? <OrderLinks orders={waiting} /> : <Empty icon={CircleCheck} title={t('payments.none')} to="/orders" action={t('nav.orders')} />}
    </>
  );
}
