import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { PAYMENT_METHODS, hasAccess, useCatalog, useStudent } from '@drtein/data';
import { PageHead, SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import Field from '../components/Field.jsx';
import { createOrder, openOrderFor } from '../services/orderService.js';
import { findCourse } from '../services/studentService.js';

export default function NewOrderPage() {
  const { t, pick, formatPrice } = useI18n();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const course = findCourse(courseId);
  const owned = useStudent((s) => hasAccess(s, courseId));
  const open = useStudent((s) => openOrderFor(s.orders, courseId));
  const ready = useCatalog((c) => Object.values(c.accounts).some((a) => a.number));
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);
  const [code, setCode] = useState('');
  const [state, setState] = useState({ sending: false, failure: null });

  if (!course || course.access !== 'purchase') return <NotFoundPage />;
  if (owned) return <Navigate to={`/learn/course/${courseId}`} replace />;
  if (open) return <Navigate to={`/learn/orders/${open.id}`} replace />;
  if (course.status !== 'available') return <Navigate to={`/courses/${course.slug}`} replace />;

  const submit = async () => {
    if (state.sending) return;
    setState({ sending: true, failure: null });
    try {
      navigate(`/learn/orders/${await createOrder(courseId, method, code)}`, { replace: true });
    } catch (error) {
      setState({ sending: false, failure: error.code ?? 'network' });
    }
  };

  return (
    <>
      <PageHead title={t('orders.newTitle')} back={{ to: `/courses/${course.slug}`, label: pick(course.title) }} />
      <div className="box order-new">
        <dl className="order-sum">
          <div><dt>{pick(course.title)}</dt><dd>{formatPrice(course.price)}</dd></div>
          <div><dt>{t('orders.access')}</dt><dd>{t('courses.lifetime')}</dd></div>
        </dl>
        <h2>{t('payment.methods')}</h2>
        <SegmentedControl label={t('payment.methods')} value={method} onChange={setMethod} options={PAYMENT_METHODS.map((m) => ({ value: m, label: t(`payment.${m}`) }))} />
        <Field name="coupon" label={t('orders.coupon')} hint={t('orders.couponHint')} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
        <FormFailure code={state.failure} />
        <button type="button" className="btn btn-primary" onClick={submit} aria-disabled={state.sending}>{state.sending ? t('auth.sending') : t('orders.create')}</button>
      </div>
      {!ready && <p className="notice">{t('orders.noAccount')}</p>}
    </>
  );
}
