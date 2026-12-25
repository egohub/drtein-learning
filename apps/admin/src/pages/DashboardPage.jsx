import { Link } from 'react-router';
import { ChevronRight, CircleCheck } from 'lucide-react';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import LogList from '../components/LogList.jsx';
import MonthlyIncome from '../components/MonthlyIncome.jsx';
import OrderLinks from '../components/OrderLinks.jsx';
import { useAdmin, useCan, useUser } from '../services/adminStore.js';
import { usePeople } from '../services/peopleService.js';
import { incomeReport, isWithin, lastMonths, passRate } from '../services/reportService.js';

export default function DashboardPage() {
  const { t, formatNumber, formatPrice } = useI18n();
  const user = useUser();
  const can = useCan();
  const { students, orders, attempts } = usePeople();
  const log = useAdmin((s) => s.log);

  const waiting = orders.filter((o) => o.status === 'checking').reverse(); // The longest wait comes first.
  const months = lastMonths(6);
  const month = months.at(-1);
  const report = incomeReport(orders, months);
  const facts = [
    { to: '/reports', needs: 'reports', label: t('dashboard.income'), value: formatPrice(report.monthly.at(-1).income) },
    { to: '/students', needs: 'students', label: t('dashboard.newStudents'), value: formatNumber(students.filter((s) => isWithin(s.joinedAt, month)).length) },
    { to: '/students', needs: 'students', label: t('dashboard.students'), value: formatNumber(students.length) },
    { to: '/exams', needs: 'content', label: t('dashboard.passRate'), value: `${formatNumber(passRate(attempts))}%` },
  ].filter((f) => can(f.needs));

  return (
    <>
      <PageHead title={t('dashboard.hello', { name: user.name })} />
      {can('payments') && (
        <section>
          <div className="row-head">
            <h2>{t('payments.waiting', { count: waiting.length })}</h2>
            <Link to="/payments">{t('dashboard.all')}<ChevronRight size={16} aria-hidden="true" /></Link>
          </div>
          {waiting.length ? <OrderLinks orders={waiting.slice(0, 4)} /> : <p className="all-done"><CircleCheck size={20} aria-hidden="true" />{t('payments.none')}</p>}
        </section>
      )}
      <ul className="facts">
        {facts.map(({ to, label, value }) => <li key={label}><Link to={to}><span>{label}</span><strong>{value}</strong></Link></li>)}
      </ul>
      {can('reports') && <MonthlyIncome monthly={report.monthly} />}
      {can('reports') && (
        <section className="dashboard-log">
          <h2>{t('nav.log')}</h2>
          <LogList entries={log.slice(0, 5)} />
        </section>
      )}
    </>
  );
}
