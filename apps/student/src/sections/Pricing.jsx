import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Check } from 'lucide-react';
import { loadCatalog, useCatalog, useStudent } from '@drtein/data';
import { SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { priceRange } from '../services/courseService.js';

const Points = ({ items }) => (
  <ul className="check-list">
    {items.map((p) => <li key={p}><Check size={18} aria-hidden="true" />{p}</li>)}
  </ul>
);

export default function Pricing() {
  const { t, formatPrice } = useI18n();
  const [period, setPeriod] = useState('yearly');
  const signedIn = useStudent((s) => s.session);
  const plans = useCatalog((c) => c.plans);
  const range = priceRange(useCatalog((c) => c.courses));
  // The course list above shows the error if this fails.
  useEffect(() => { loadCatalog('public').catch(() => {}); }, []);

  return (
    <section id="pricing" className="section section--surface">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('pricing.title')}</h2>
          <p>{t('pricing.lead')}</p>
        </div>
        <div className="pricing">
          <div className="price-panel">
            <h3>{t('pricing.single.name')}</h3>
            {range && <p className="price">{range.min === range.max ? formatPrice(range.min) : t('pricing.single.from', { price: formatPrice(range.min) })}</p>}
            <p className="price-note">{t('pricing.single.per')}</p>
            <Points items={t('pricing.single.points')} />
            <Link to="/courses" className="btn btn-outline-primary">{t('pricing.single.cta')}</Link>
          </div>
          <div className="price-panel price-panel--dark">
            <div className="price-panel__head">
              <h3>{t('pricing.plan.name')}</h3>
              {plans && (
                <SegmentedControl
                  size="sm"
                  label={t('pricing.plan.period')}
                  value={period}
                  onChange={setPeriod}
                  options={[{ value: 'monthly', label: t('pricing.plan.monthly') }, { value: 'yearly', label: t('pricing.plan.yearly') }]}
                />
              )}
            </div>
            <div aria-live="polite">
              <p className="price">{plans ? formatPrice(plans[period]) : t('pricing.plan.undecided')}</p>
              <p className="price-note">
                {!plans && t('pricing.plan.undecidedNote')}
                {plans && period === 'monthly' && t('pricing.plan.perMonth')}
                {plans && period === 'yearly' && `${t('pricing.plan.perYear')} · ${t('pricing.plan.saving', { price: formatPrice(plans.monthly * 12 - plans.yearly) })}`}
              </p>
            </div>
            <Points items={t('pricing.plan.points')} />
            {plans && <Link to={signedIn ? `/learn/subscribe?plan=${period}` : '/register'} className="btn btn-light">{t(signedIn ? 'subscribe.start' : 'pricing.plan.cta')}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
