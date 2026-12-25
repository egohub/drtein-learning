import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useCatalog, useDemo } from '@drtein/demo';
import { PageHead, Tag, useForm } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { RECEIPT_MAX_MB, submitReceipt } from '../services/orderService.js';
import { findCourse } from '../services/studentService.js';
import { required } from '../services/validation.js';
import { STATUS_TONES } from './OrdersPage.jsx';

const checkReceipt = (file) => {
  if (!file) return 'receiptMissing';
  if (!file.type.startsWith('image/')) return 'receiptType';
  return file.size > RECEIPT_MAX_MB * 1024 * 1024 ? 'receiptSize' : null;
};
const rules = { reference: required('referenceMissing'), receipt: checkReceipt };

function Preview({ file }) {
  const { t } = useI18n();
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url && <img src={url} alt={t('orders.preview')} className="receipt-preview" />;
}

function ReceiptForm({ order }) {
  const { t } = useI18n();
  const { values, field, status, failure, formProps } = useForm({
    initial: { reference: '', receipt: null },
    rules,
    send: ({ reference, receipt }) => submitReceipt(order.id, { reference, file: receipt }),
  });
  const { value, ...receipt } = field('receipt');
  return (
    <form {...formProps} className="receipt-form">
      <Field {...field('reference')} label={t('orders.reference')} hint={t('orders.referenceHint')} autoComplete="off" />
      <Field {...receipt} type="file" accept="image/*" label={t('orders.receipt')} hint={t('orders.receiptHint', { size: RECEIPT_MAX_MB })} />
      {value && !checkReceipt(value) && <Preview file={value} />}
      <FormFailure code={failure} />
      <button type="submit" className="btn btn-primary" aria-disabled={status === 'sending'}>{status === 'sending' ? t('auth.sending') : t('orders.send')}</button>
    </form>
  );
}

export default function OrderPage() {
  const { t, pick, formatPrice, formatDate } = useI18n();
  const { id } = useParams();
  const order = useDemo((s) => s.orders.find((o) => o.id === id));
  const account = useCatalog((c) => c.accounts[order?.method]);
  if (!order) return <NotFoundPage />;
  const course = findCourse(order.courseId);
  const canSend = order.status === 'awaiting' || order.status === 'rejected';

  return (
    <>
      <PageHead title={t('orders.title', { id })} back={{ to: '/learn/orders', label: t('portal.nav.orders') }} />
      <div className="box">
        <Tag tone={STATUS_TONES[order.status]}>{t(`orders.status.${order.status}`)}</Tag>
        <p className="order-message" role="status">{t(`orders.message.${order.status}`)}{order.status === 'rejected' && ` ${t(`orders.reasons.${order.reason ?? 'unclear'}`)}`}</p>
        <dl className="order-sum">
          <div><dt>{pick(course.title)}</dt><dd>{formatPrice(order.amount)}</dd></div>
          {order.coupon && <div><dt>{t('orders.coupon')}</dt><dd>{order.coupon}</dd></div>}
          <div><dt>{t('orders.method')}</dt><dd>{t(`payment.${order.method}`)}</dd></div>
          {order.reference && <div><dt>{t('orders.reference')}</dt><dd>{order.reference}</dd></div>}
          {order.fileName && <div><dt>{t('orders.receipt')}</dt><dd>{order.fileName}</dd></div>}
        </dl>
        {order.status === 'approved' && <Link to={`/learn/course/${course.id}`} className="btn btn-primary">{t('course.open')}</Link>}
      </div>

      {canSend && (
        <>
          <section className="box">
            <h2>{t(`payment.steps.${order.method}.title`)}</h2>
            <p>{t(`payment.steps.${order.method}.body`)}</p>
            {account?.number && (
              <dl className="order-sum">
                <div><dt>{t('orders.accountName')}</dt><dd>{account.name}</dd></div>
                <div><dt>{t('orders.accountNumber')}</dt><dd>{account.number}</dd></div>
              </dl>
            )}
            <p className="notice">{account?.number ? t('orders.noMoney') : t('orders.noAccount')}</p>
          </section>
          <section className="box">
            <h2>{t('payment.steps.receipt.title')}</h2>
            <ReceiptForm key={order.history.length} order={order} />
          </section>
        </>
      )}

      {order.status === 'checking' && (
        <section className="notice admin-stand-in">
          <p>{t('orders.adminNote')}</p>
          <div>
            <a className="btn btn-primary" href={`${import.meta.env.BASE_URL}admin/orders/${id}`} target="_blank" rel="noopener">{t('orders.openAdmin')}</a>
          </div>
        </section>
      )}

      <h2>{t('orders.history')}</h2>
      <ol className="activity">
        {order.history.map((h) => <li key={h.at}><span>{t(`orders.status.${h.status}`)}</span><time dateTime={h.at}>{formatDate(h.at)}</time></li>)}
      </ol>
    </>
  );
}
