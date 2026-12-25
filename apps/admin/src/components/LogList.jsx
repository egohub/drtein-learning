import { useI18n } from '@drtein/i18n';

export default function LogList({ entries }) {
  const { t, pick, formatDate, formatTime } = useI18n();
  if (!entries.length) return <p className="muted">{t('log.empty')}</p>;
  return (
    <ul className="activity">
      {entries.map((e) => (
        <li key={e.id}>
          <span>{t(`log.${e.action}`, { target: pick(e.target ?? '') })}<br /><small>{e.by}</small></span>
          <time dateTime={e.at}>{formatDate(e.at)} {formatTime(e.at)}</time>
        </li>
      ))}
    </ul>
  );
}
