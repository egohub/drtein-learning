import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ImageOff, TriangleAlert } from 'lucide-react';
import { REJECT_REASONS, receiptUrl } from '@drtein/data';
import { Field, PageHead, Tag, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { Failure, useAction } from '../components/actions.jsx';
import { STATUS_TONES, useOptions, personName, useSoldTitle } from '../components/labels.js';
import { useAdmin, useCan } from '../services/adminStore.js';
import { decideOrder, sameReference, usePeople } from '../services/peopleService.js';
import NotFoundPage from './NotFoundPage.jsx';

function Decision({ order }) {
  const { t } = useI18n();
  const { options } = useOptions();
  const { busy, failure, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  return (
    <section className="box">
      <h2>{t('order.decide')}</h2>
      <ul className="plain-list">{t('order.checks').map((c) => <li key={c}>{c}</li>)}</ul>
      <Failure code={failure} />
      {rejecting ? (
        <div className="decision">
          <Field as="select" label={t('order.reason')} hint={t('order.reasonHint')} value={reason} onChange={(e) => setReason(e.target.value)}>
            {options('reasons', REJECT_REASONS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <div className="button-row">
            <button type="button" className="btn btn-primary" aria-disabled={busy} onClick={() => run(() => decideOrder(order.id, false, reason), 'rejected')}>{busy ? t('common.saving') : t('order.confirmReject')}</button>
            <button type="button" className="btn btn-outline-primary" onClick={() => setRejecting(false)}>{t('common.cancel')}</button>
          </div>
        </div>
      ) : (
        <div className="button-row">
          <button type="button" className="btn btn-primary" aria-disabled={busy} onClick={() => run(() => decideOrder(order.id, true), 'approved')}>{busy ? t('common.saving') : t(order.plan ? 'order.approvePlan' : 'order.approve')}</button>
          <button type="button" className="btn btn-outline-primary" onClick={() => setRejecting(true)}>{t('order.reject')}</button>
        </div>
      )}
    </section>
  );
}

function Receipt({ order }) {
  const { t } = useI18n();
  const path = order.receiptPath;
  const { status, data: image, retry } = useRequest(useCallback(async () => (path ? receiptUrl(path) : null), [path]));
  return (
    <section>
      <h2>{t('order.receipt')}</h2>
      {status === 'loading' && <p className="receipt receipt--none" role="status">{t('common.loading')}</p>}
      {status === 'error' && <p className="receipt receipt--none" role="alert">{t('order.imageFailed')} <button type="button" className="text-button" onClick={retry}>{t('common.retry')}</button></p>}
      {status === 'ready' && (image
        ? <img src={image} alt={t('order.receiptAlt', { id: order.id })} className="receipt" />
        : <p className="receipt receipt--none"><ImageOff size={24} aria-hidden="true" />{t('order.noReceipt')}</p>)}
    </section>
  );
}

export default function OrderPage() {
  const { t, formatPrice, formatDate, formatTime } = useI18n();
  const soldTitle = useSoldTitle();
  const { id } = useParams();
  const { orders, students } = usePeople();
  const staff = useAdmin((s) => s.staff);
  const can = useCan();
  const order = orders.find((o) => o.id === id);
  if (!order) return <NotFoundPage />;

  const student = students.find((s) => s.id === order.studentId);
  const twins = sameReference(order, orders);
  const next = orders.filter((o) => o.status === 'checking' && o.id !== id).at(-1);
  const facts = [
    ['student', can('students') ? <Link to={`/students/${student.id}`}>{personName(student)}</Link> : personName(student)],
    ['item', soldTitle(order)],
    ['amount', formatPrice(order.amount)],
    ...(order.coupon ? [['coupon', order.coupon]] : []),
    ['method', t(`methods.${order.method}`)],
    ...(order.reference ? [['reference', order.reference]] : []),
    ...(order.status === 'rejected' ? [['reason', t(`reasons.${order.reason ?? 'unclear'}`)]] : []),
  ];

  return (
    <>
      <PageHead title={t('order.title', { id })} back={{ to: '/orders', label: t('nav.orders') }}>
        <Tag tone={STATUS_TONES[order.status]}>{t(`status.${order.status}`)}</Tag>
      </PageHead>
      {twins.length > 0 && (
        <div className="warning" role="alert">
          <TriangleAlert size={22} aria-hidden="true" />
          <p>{t('order.sameReference')} {twins.map((o) => <Link key={o.id} to={`/orders/${o.id}`}>{o.id} ({t(`status.${o.status}`)})</Link>)}</p>
        </div>
      )}
      <div className="split">
        <div>
          <dl className="order-sum">
            {facts.map(([key, value]) => <div key={key}><dt>{t(`columns.${key}`)}</dt><dd>{value}</dd></div>)}
          </dl>
          {order.status === 'checking' && <Decision order={order} />}
          {order.status !== 'checking' && next && <Link to={`/orders/${next.id}`} className="btn btn-primary page-action">{t('order.next')}</Link>}
          <section className="page-action">
            <h2>{t('order.history')}</h2>
            <ol className="activity">
              {order.history.map((h) => (
                <li key={h.at + h.status}>
                  <span>{t(`status.${h.status}`)}{h.by && <><br /><small>{staff.find((m) => m.id === h.by)?.name}</small></>}</span>
                  <time dateTime={h.at}>{formatDate(h.at)} {formatTime(h.at)}</time>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <Receipt order={order} />
      </div>
    </>
  );
}
