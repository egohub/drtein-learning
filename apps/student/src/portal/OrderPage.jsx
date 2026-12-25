import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import Field from '../components/Field.jsx';
import { useForm } from '../hooks/useForm.js';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { useDemo } from '../services/demoStore.js';
import { RECEIPT_MAX_MB, decideOrder, submitReceipt } from '../services/orderService.js';
import { findCourse } from '../services/studentService.js';
import { required } from '../services/validation.js';
import { STATUS_TONES } from './OrdersPage.jsx';
import { PageHead, Tag } from './parts.jsx';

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
    send: ({ reference, receipt }) => submitReceipt(order.id, { reference, fileName: receipt.name }),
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
  if (!order) return <NotFoundPage />;
  const course = findCourse(order.courseId);
  const canSend = order.status === 'awaiting' || order.status === 'rejected';

  return (
    <>
      <PageHead title={t('orders.title', { id })} back={{ to: '/learn/orders', label: t('portal.nav.orders') }} />
      <div className="box">
        <Tag tone={STATUS_TONES[order.status]}>{t(`orders.status.${order.status}`)}</Tag>
        <p className="order-message" role="status">{t(`orders.message.${order.status}`)}</p>
        <dl className="order-sum">
          <div><dt>{pick(course.title)}</dt><dd>{formatPrice(order.amount)}</dd></div>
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
            <p className="notice">{t('orders.noAccount')}</p>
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
            <button type="button" className="btn btn-primary" onClick={() => decideOrder(id, true)}>{t('orders.approve')}</button>
            <button type="button" className="btn btn-outline-primary" onClick={() => decideOrder(id, false)}>{t('orders.reject')}</button>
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
