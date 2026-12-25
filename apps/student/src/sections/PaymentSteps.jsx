import { useState } from 'react';
import { SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

const METHODS = ['kbzpay', 'wavepay', 'bank'];

export default function PaymentSteps() {
  const { t, formatNumber } = useI18n();
  const [method, setMethod] = useState('kbzpay');
  const steps = ['order', method, 'receipt', 'access'];
  return (
    <section id="payment" className="section">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('payment.title')}</h2>
          <p>{t('payment.lead')}</p>
        </div>
        <SegmentedControl label={t('payment.methods')} value={method} onChange={setMethod} options={METHODS.map((m) => ({ value: m, label: t(`payment.${m}`) }))} />
        <ol className="steps">
          {steps.map((step, i) => (
            <li key={i}>
              <span className="steps__number" aria-hidden="true">{formatNumber(i + 1)}</span>
              <h3>{t(`payment.steps.${step}.title`)}</h3>
              <p>{t(`payment.steps.${step}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
