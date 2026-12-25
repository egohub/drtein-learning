import { isRunning } from '@drtein/demo';
import { useI18n } from '@drtein/i18n';
import { endSubscription, extendSubscription } from '../services/peopleService.js';
import { ConfirmButton, Failure, useAction } from './actions.jsx';
import { usePersonName } from './labels.js';

export default function SubscriptionActions({ student }) {
  const { t } = useI18n();
  const { busy, failure, run } = useAction();
  const name = usePersonName()(student);
  return (
    <>
      <div className="button-row">
        {['monthly', 'yearly'].map((plan) => (
          <button key={plan} type="button" className="btn btn-outline-primary btn-sm" aria-disabled={busy} aria-label={t(`subscriptions.add.${plan}For`, { name })} onClick={() => run(() => extendSubscription(student.id, plan), 'extended')}>{t(`subscriptions.add.${plan}`)}</button>
        ))}
        {isRunning(student.subscription) && (
          <ConfirmButton className="btn btn-outline-primary btn-sm" label={t('subscriptions.end')} title={t('subscriptions.endTitle', { name })} body={t('subscriptions.endBody')} change={() => endSubscription(student.id)} done="ended" />
        )}
      </div>
      <Failure code={failure} />
    </>
  );
}
