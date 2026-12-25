import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { BadgeCheck } from 'lucide-react';
import { PAYMENT_METHODS, isRunning, useCatalog, useStudent } from '@drtein/data';
import { Empty, PageHead, SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import { PLANS, createPlanOrder, openPlanOrder, subscriptionsOpen } from '../services/orderService.js';

export default function SubscribePage() {
  const { t, pick, formatPrice, formatDate } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const subscription = useStudent((s) => s.subscription);
  const open = useStudent((s) => openPlanOrder(s.orders));
  const { plans, courses, accounts } = useCatalog((c) => c);
  const asked = params.get('plan');
  const [plan, setPlan] = useState(PLANS.includes(asked) ? asked : open?.plan ?? 'yearly');
  const [method, setMethod] = useState(open?.method ?? PAYMENT_METHODS[0]);
  const [state, setState] = useState({ sending: false, failure: null });

  // Once a receipt is sent, that order has to be settled first.
  if (open && open.status !== 'awaiting' && !state.sending) return <Navigate to={`/learn/orders/${open.id}`} replace />;
  const back = { to: '/learn/dashboard', label: t('portal.nav.dashboard') };
  if (!subscriptionsOpen({ plans, courses })) {
    return (
      <>
        <PageHead title={t('subscribe.title')} back={back} />
        <Empty icon={BadgeCheck} title={t('subscribe.notOpen')} body={t('subscribe.notOpenBody')} to="/courses" action={t('hero.browse')} />
      </>
    );
  }

  const submit = async () => {
    if (state.sending) return;
    setState({ sending: true, failure: null });
    try {
      navigate(`/learn/orders/${await createPlanOrder(plan, method)}`, { replace: true });
    } catch (error) {
      setState({ sending: false, failure: error.code ?? 'network' });
    }
  };
  const included = courses.filter((c) => c.access === 'subscription' && c.status === 'available');

  return (
    <>
      <PageHead title={t('subscribe.title')} back={back} />
      {isRunning(subscription) && <p className="notice">{t('subscribe.extend', { date: formatDate(subscription.endsAt) })}</p>}
      <div className="box order-new">
        <h2>{t('subscribe.plan')}</h2>
        <SegmentedControl label={t('subscribe.plan')} value={plan} onChange={setPlan} options={PLANS.map((p) => ({ value: p, label: t(`pricing.plan.${p}`) }))} />
        <dl className="order-sum" aria-live="polite">
          <div><dt>{t(`subscribe.length.${plan}`)}</dt><dd>{formatPrice(plans[plan])}</dd></div>
          {plan === 'yearly' && <div><dt>{t('subscribe.saving')}</dt><dd>{formatPrice(plans.monthly * 12 - plans.yearly)}</dd></div>}
        </dl>
        <p className="muted">{t('subscribe.noRenewal')}</p>
        <h2>{t('payment.methods')}</h2>
        <SegmentedControl label={t('payment.methods')} value={method} onChange={setMethod} options={PAYMENT_METHODS.map((m) => ({ value: m, label: t(`payment.${m}`) }))} />
        <FormFailure code={state.failure} />
        <button type="button" className="btn btn-primary" onClick={submit} aria-disabled={state.sending}>{state.sending ? t('auth.sending') : t('orders.create')}</button>
      </div>
      {!Object.values(accounts).some((a) => a.number) && <p className="notice">{t('orders.noAccount')}</p>}
      <h2>{t('subscribe.included')}</h2>
      <ul className="check-list">{included.map((c) => <li key={c.id}><BadgeCheck size={18} aria-hidden="true" />{pick(c.title)}</li>)}</ul>
    </>
  );
}
