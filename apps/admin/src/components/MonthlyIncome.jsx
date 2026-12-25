import { useI18n } from '@drtein/i18n';

/** Income by month. Bars are labelled in thousands; the exact amount shows on hover, focus and in the table. */
export default function MonthlyIncome({ monthly }) {
  const { t, formatNumber, formatPrice } = useI18n();
  const max = Math.max(...monthly.map((m) => m.income), 1);
  const monthName = (m) => t('months')[m.start.getMonth()];
  return (
    <section className="chart" aria-labelledby="income-title">
      <h2 id="income-title">{t('reports.monthly')}</h2>
      <p className="muted">{t('reports.thousands')}</p>
      <ol className="bars">
        {monthly.map((m) => (
          <li key={m.key} tabIndex={0} aria-label={`${monthName(m)}: ${formatPrice(m.income)}`}>
            <span className="bars__tip" aria-hidden="true">{formatPrice(m.income)}</span>
            <span className="bars__value">{formatNumber(Math.round(m.income / 1000))}</span>
            <span className="bars__bar" style={{ height: `${(m.income / max) * 150}px` }} />
            <span className="bars__label">{monthName(m)}</span>
          </li>
        ))}
      </ol>
      <details>
        <summary>{t('reports.asTable')}</summary>
        <table className="plain-table">
          <thead><tr><th scope="col">{t('columns.month')}</th><th scope="col">{t('columns.income')}</th></tr></thead>
          <tbody>{monthly.map((m) => <tr key={m.key}><th scope="row">{monthName(m)}</th><td>{formatPrice(m.income)}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}
