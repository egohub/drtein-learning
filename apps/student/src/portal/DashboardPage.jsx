import { Link } from 'react-router';
import { ChevronRight, Play } from 'lucide-react';
import { accessibleIds, isRunning, useCatalog, useStudent } from '@drtein/data';
import { Curve, PageHead, Progress } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { courseProgress, findCourse, getLessons } from '../services/studentService.js';
import { openPlanOrder, subscriptionsOpen } from '../services/orderService.js';
import CourseProgressList from './CourseProgressList.jsx';

function ContinueCard({ course, done }) {
  const { t, pick, formatClock } = useI18n();
  const position = useStudent((s) => s.position);
  const { next, finished, total, percent } = courseProgress(course.id, done);
  const time = position[next.id] ?? 0;
  return (
    <section className="continue" aria-labelledby="continue-title">
      <div className="continue__art"><Curve name={course.curve} tone="dark" /></div>
      <div className="continue__body">
        <p className="continue__course">{pick(course.title)}</p>
        <h2 id="continue-title">{pick(next.title)}</h2>
        <Progress percent={percent} label={t('lesson.progress')} />
        <p className="continue__note">{t('lesson.courseProgress', { total, done: finished })}</p>
        <Link to={`/learn/lesson/${next.id}`} className="btn btn-light">
          <Play size={18} aria-hidden="true" />{time > 0 && time < next.duration ? t('lesson.resume', { time: formatClock(time) }) : t('dashboard.start')}
        </Link>
      </div>
    </section>
  );
}

function Activity() {
  const { t, pick, formatDate } = useI18n();
  const activity = useStudent((s) => s.activity);
  const describe = ({ type, courseId, lessonId }) => {
    const lesson = lessonId && getLessons(courseId).find((l) => l.id === lessonId);
    return t(`dashboard.activity.${type}`, { course: courseId ? pick(findCourse(courseId).title) : '', lesson: lesson ? pick(lesson.title) : '' });
  };
  return (
    <section>
      <h2>{t('dashboard.recent')}</h2>
      {activity.length === 0 && <p className="muted">{t('dashboard.noActivity')}</p>}
      <ul className="activity">
        {activity.slice(0, 5).map((a) => <li key={a.at + a.type}><span>{describe(a)}</span><time dateTime={a.at}>{formatDate(a.at)}</time></li>)}
      </ul>
    </section>
  );
}

export default function DashboardPage() {
  const { t, formatNumber, formatDate } = useI18n();
  const name = useStudent((s) => s.name);
  const state = useStudent((s) => s);
  const done = useStudent((s) => s.done);
  const attempts = useStudent((s) => s.attempts);
  const certificates = useStudent((s) => s.certificates);
  const orders = useStudent((s) => s.orders);

  const onSale = subscriptionsOpen(useCatalog((c) => c));
  const planOrder = openPlanOrder(orders);
  const ids = accessibleIds(state);
  const current = ids.find((id) => {
    const { total, finished } = courseProgress(id, done);
    return finished < total;
  });
  const subscribed = isRunning(state.subscription);
  const latest = attempts[0];
  const facts = [
    { to: '/learn/my-courses', label: t('dashboard.lessonsDone'), value: formatNumber(Object.keys(done).length) },
    { to: '/learn/results', label: t('dashboard.lastResult'), value: latest ? `${formatNumber(latest.percent)}%` : t('dashboard.none') },
    { to: '/learn/certificates', label: t('portal.nav.certificates'), value: formatNumber(certificates.length) },
    { to: '/learn/orders', label: t('portal.nav.orders'), value: formatNumber(orders.length) },
  ];

  return (
    <>
      <PageHead title={t('dashboard.hello', { name })} />
      {current && <ContinueCard course={findCourse(current)} done={done} />}
      <ul className="facts">
        {facts.map(({ to, label, value }) => <li key={to}><Link to={to}><span>{label}</span><strong>{value}</strong></Link></li>)}
      </ul>
      <section>
        <div className="row-head">
          <h2>{t('portal.nav.my-courses')}</h2>
          <Link to="/learn/my-courses">{t('courses.all')}<ChevronRight size={16} aria-hidden="true" /></Link>
        </div>
        <CourseProgressList ids={ids.slice(0, 3)} headingLevel="h3" />
      </section>
      <div className="dashboard__pair">
        <Activity />
        <section>
          <h2>{t('pricing.plan.name')}</h2>
          <p>{subscribed ? t('dashboard.planUntil', { date: formatDate(state.subscription.endsAt) }) : t('dashboard.noPlan')}</p>
          {planOrder && <Link to={`/learn/orders/${planOrder.id}`} className="btn btn-outline-primary">{t('subscribe.seeOrder')}</Link>}
          {!planOrder && onSale && <Link to="/learn/subscribe" className="btn btn-outline-primary">{t(subscribed ? 'subscribe.renew' : 'subscribe.start')}</Link>}
          {!subscribed && !onSale && <p className="muted">{t('pricing.plan.undecidedNote')}</p>}
        </section>
      </div>
    </>
  );
}
