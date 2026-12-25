import { Link } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { usePageTitle } from '../hooks/usePageTitle.js';

/** Heading of every portal page. `back` is { to, label }. */
export function PageHead({ title, lead, back }) {
  const { t } = useI18n();
  usePageTitle(t('meta.title'), title);
  return (
    <div className="page-head">
      {back && <Link to={back.to} className="back-link"><ChevronLeft size={18} aria-hidden="true" />{back.label}</Link>}
      <h1>{title}</h1>
      {lead && <p>{lead}</p>}
    </div>
  );
}

export function Progress({ percent, label }) {
  return (
    <div className="progress-line" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

/** Nothing here yet, and where to go to change that. */
export function Empty({ icon: Icon, title, body, to, action }) {
  return (
    <div className="dt-status">
      <Icon size={28} aria-hidden="true" />
      <h2>{title}</h2>
      {body && <p>{body}</p>}
      {to && <Link to={to} className="btn btn-primary">{action}</Link>}
    </div>
  );
}

export const Tag = ({ tone, children }) => <span className={`tag tag--${tone}`}>{children}</span>;
