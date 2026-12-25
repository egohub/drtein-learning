import { useState } from 'react';
import { Download } from 'lucide-react';
import { findCourse, getLessons, useCatalog } from '@drtein/demo';
import { PageHead, Progress, SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import MonthlyIncome from '../components/MonthlyIncome.jsx';
import { usePersonName } from '../components/labels.js';
import { decidedAt, usePeople } from '../services/peopleService.js';
import { completion, downloadCsv, incomeReport, isWithin, lastMonths, passRate, questionDifficulty } from '../services/reportService.js';

const PERIODS = [3, 6, 12];

function IncomeTable({ title, rows, nameOf }) {
  const { t, formatNumber, formatPrice } = useI18n();
  return (
    <section>
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="muted">{t('reports.nothing')}</p> : (
        <table className="plain-table">
          <thead><tr><th scope="col">{t('columns.name')}</th><th scope="col">{t('columns.sales')}</th><th scope="col">{t('columns.income')}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{nameOf(r.id)}</th><td>{formatNumber(r.count)}</td><td>{formatPrice(r.income)}</td></tr>)}</tbody>
        </table>
      )}
    </section>
  );
}

export default function ReportsPage() {
  const { t, pick, formatNumber, formatPrice } = useI18n();
  const [period, setPeriod] = useState(6);
  const people = usePeople();
  const catalog = useCatalog((c) => c);
  const personName = usePersonName();

  const months = lastMonths(period);
  const span = { start: months[0].start, end: months.at(-1).end };
  const report = incomeReport(people.orders, months);
  const attempts = people.attempts.filter((a) => isWithin(a.submittedAt, span));
  const open = catalog.courses.filter((c) => getLessons(c.id, catalog).length > 0);
  const facts = [
    [t('reports.income'), formatPrice(report.total)],
    [t('columns.sales'), formatNumber(report.approved.length)],
    [t('dashboard.newStudents'), formatNumber(people.students.filter((s) => isWithin(s.joinedAt, span)).length)],
    [t('dashboard.passRate'), attempts.length ? `${formatNumber(passRate(attempts))}%` : t('common.none')],
  ];

  const exportSales = () => downloadCsv(`drtein-sales-${months[0].key}-${months.at(-1).key}.csv`, [
    ['order', 'student', 'course', 'method', 'reference', 'amount', 'approved'].map((c) => t(`columns.${c}`)),
    ...report.approved.map((o) => [o.id, personName(people.students.find((s) => s.id === o.studentId)), findCourse(o.courseId).title.en, t(`methods.${o.method}`), o.reference, o.amount, decidedAt(o).slice(0, 10)]),
  ]);

  return (
    <>
      <PageHead title={t('nav.reports')} lead={t('leads.reports')}>
        <button type="button" className="btn btn-outline-primary" onClick={exportSales} disabled={!report.approved.length}><Download size={18} aria-hidden="true" />{t('reports.download')}</button>
      </PageHead>
      <SegmentedControl label={t('reports.period')} value={period} onChange={setPeriod} options={PERIODS.map((n) => ({ value: n, label: t('reports.months', { count: n }) }))} />
      <ul className="facts">{facts.map(([label, value]) => <li key={label}><div><span>{label}</span><strong>{value}</strong></div></li>)}</ul>
      <MonthlyIncome monthly={report.monthly} />
      <div className="two-lists">
        <IncomeTable title={t('reports.byMethod')} rows={report.byMethod} nameOf={(id) => t(`methods.${id}`)} />
        <IncomeTable title={t('reports.byCourse')} rows={report.byCourse} nameOf={(id) => pick(findCourse(id).title)} />
      </div>
      <div className="two-lists">
        <section>
          <h2>{t('reports.completion')}</h2>
          <ul className="meters">
            {open.map((c) => {
              const { students, percent } = completion(c.id, getLessons(c.id, catalog).length, people.students);
              return <li key={c.id}><span>{pick(c.title)}</span><span>{formatNumber(percent)}%</span><Progress percent={percent} label={pick(c.title)} /><small>{t('reports.students', { count: students })}</small></li>;
            })}
          </ul>
        </section>
        <section>
          <h2>{t('reports.hardest')}</h2>
          {attempts.length === 0 && <p className="muted">{t('reports.nothing')}</p>}
          <ul className="meters">
            {questionDifficulty(attempts).slice(0, 5).map((q) => {
              const stem = pick(catalog.questions.find((x) => x.id === q.id).stem);
              return <li key={q.id}><span>{stem}</span><span>{formatNumber(q.wrong)}%</span><Progress percent={q.wrong} label={stem} /><small>{t('reports.asked', { count: q.asked })}</small></li>;
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
