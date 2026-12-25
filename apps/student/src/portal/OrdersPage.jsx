import { Link } from 'react-router';
import { ReceiptText } from 'lucide-react';
import { useStudent } from '@drtein/data';
import { Empty, PageHead, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useOrderTitle } from '../hooks/useOrderTitle.js';

export const STATUS_TONES = { awaiting: 'wait', checking: 'wait', approved: 'good', rejected: 'bad' };

export default function OrdersPage() {
  const { t, formatPrice, formatDate } = useI18n();
  const titleOf = useOrderTitle();
  const orders = useStudent((s) => s.orders);
  return (
    <>
      <PageHead title={t('portal.nav.orders')} lead={t('orders.lead')} />
      {orders.length === 0 && <Empty icon={ReceiptText} title={t('orders.empty')} to="/courses?price=paid" action={t('hero.browse')} />}
      <ul className="link-list">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/learn/orders/${o.id}`}>
              <ReceiptText size={20} aria-hidden="true" />
              <span>{titleOf(o)}<br /><small>{o.id} · {formatPrice(o.amount)} · {formatDate(o.history[0].at)}</small></span>
              <Tag tone={STATUS_TONES[o.status]}>{t(`orders.status.${o.status}`)}</Tag>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
