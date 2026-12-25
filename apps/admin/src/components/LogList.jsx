import { useI18n } from '@drtein/i18n';
import { useAdmin } from '../services/adminStore.js';

export default function LogList({ entries }) {
  const { t, pick, formatDate, formatTime } = useI18n();
  const staff = useAdmin((s) => s.staff);
  if (!entries.length) return <p className="muted">{t('log.empty')}</p>;
  return (
    <ul className="activity">
      {entries.map((e) => (
        <li key={e.at + e.action}>
          <span>{t(`log.${e.action}`, { target: pick(e.target) })}<br /><small>{staff.find((m) => m.id === e.by)?.name}</small></span>
          <time dateTime={e.at}>{formatDate(e.at)} {formatTime(e.at)}</time>
        </li>
      ))}
    </ul>
  );
}
