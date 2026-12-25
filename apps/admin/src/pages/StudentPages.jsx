import { useState } from 'react';
import { useParams } from 'react-router';
import { getLessons, isRunning, useCatalog } from '@drtein/demo';
import { Field, PageHead, Progress, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { ConfirmButton, Failure, useAction } from '../components/actions.jsx';
import ListPage from '../components/ListPage.jsx';
import OrderLinks from '../components/OrderLinks.jsx';
import SubscriptionActions from '../components/SubscriptionActions.jsx';
import { STATUS_TONES, useOptions, usePersonName } from '../components/labels.js';
import { useCan } from '../services/adminStore.js';
import { giveCourse, removeCourse, setSuspended, usePeople } from '../services/peopleService.js';
import NotFoundPage from './NotFoundPage.jsx';

const statusOf = (s) => (s.suspended ? 'suspended' : 'active');

export function StudentsPage() {
  const { t, formatNumber, formatDate } = useI18n();
  const { options, records } = useOptions();
  const nameOf = usePersonName();
  const { students } = usePeople();
  const courses = useCatalog((c) => c.courses);
  return (
    <ListPage
      page="students" rows={students} rowTo={(s) => `/students/${s.id}`} searchText={(s) => `${nameOf(s)} ${s.email}`}
      filters={[
        { name: 'course', options: records(courses.filter((c) => c.status === 'available')), matches: (s, v) => Boolean(s.enrolled[v]) },
        { name: 'status', options: options('status', ['active', 'suspended']), matches: (s, v) => statusOf(s) === v },
      ]}
      columns={[
        { key: 'name', cell: nameOf },
        { key: 'email', cell: (s) => s.email },
        { key: 'joined', cell: (s) => formatDate(s.joinedAt) },
        { key: 'courses', end: true, cell: (s) => formatNumber(Object.keys(s.enrolled).length) },
        { key: 'status', cell: (s) => <Tag tone={STATUS_TONES[statusOf(s)]}>{t(`status.${statusOf(s)}`)}</Tag> },
      ]}
    />
  );
}

function CourseAccess({ student, name }) {
  const { t, pick } = useI18n();
  const { records } = useOptions();
  const { busy, failure, run } = useAction();
  const catalog = useCatalog((c) => c);
  const missing = catalog.courses.filter((c) => !student.enrolled[c.id] && c.status !== 'draft');
  const [chosen, setChosen] = useState('');
  const pickId = missing.some((c) => c.id === chosen) ? chosen : missing[0]?.id;
  return (
    <section>
      <h2>{t('nav.courses')}</h2>
      <ul className="access-list">
        {Object.keys(student.enrolled).map((id) => {
          const title = pick(catalog.courses.find((c) => c.id === id).title);
          const total = getLessons(id, catalog).length;
          const done = Math.min(student.progress[id] ?? 0, total);
          return (
            <li key={id}>
              <div>
                <h3>{title}</h3>
                <p className="muted">{t('students.lessons', { done, total })}</p>
                <Progress percent={total ? Math.round((done / total) * 100) : 0} label={title} />
              </div>
              <ConfirmButton className="btn btn-outline-primary btn-sm" label={t('students.remove')} title={t('students.removeTitle', { name, course: title })} body={t('students.removeBody')} change={() => removeCourse(student.id, id)} done="saved" />
            </li>
          );
        })}
      </ul>
      {missing.length > 0 && (
        <div className="list-tools">
          <Field as="select" label={t('students.give')} value={pickId} onChange={(e) => setChosen(e.target.value)}>
            {records(missing).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <button type="button" className="btn btn-outline-primary" aria-disabled={busy} onClick={() => run(() => giveCourse(student.id, pickId), 'accessGiven')}>{t('students.giveButton')}</button>
        </div>
      )}
      <Failure code={failure} />
    </section>
  );
}

export function StudentPage() {
  const { t, pick, formatNumber, formatDate } = useI18n();
  const { id } = useParams();
  const can = useCan();
  const { students, orders, attempts, certificates } = usePeople();
  const { exams, courses } = useCatalog((c) => c);
  const { busy, failure, run } = useAction();
  const nameOf = usePersonName();
  const student = students.find((s) => s.id === id);
  if (!student) return <NotFoundPage />;
  const name = nameOf(student);
  const mine = (list) => list.filter((r) => r.studentId === id);

  return (
    <>
      <PageHead title={name} lead={`${student.email} · ${t('students.since', { date: formatDate(student.joinedAt) })}`} back={{ to: '/students', label: t('nav.students') }}>
        {student.suspended
          ? <button type="button" className="btn btn-primary" aria-disabled={busy} onClick={() => run(() => setSuspended(id, false), 'reopened')}>{t('students.reopen')}</button>
          : <ConfirmButton label={t('students.suspend')} title={t('students.suspendTitle', { name })} body={t('students.suspendBody')} change={() => setSuspended(id, true)} done="suspended" />}
      </PageHead>
      <Failure code={failure} />
      {student.suspended && <p className="warning">{t('students.isSuspended')}</p>}
      <div className="stack">
        <CourseAccess student={student} name={name} />
        <section>
          <h2>{t('nav.subscriptions')}</h2>
          <p>{isRunning(student.subscription) ? t('students.planUntil', { plan: t(`plans.${student.subscription.plan}`), date: formatDate(student.subscription.endsAt) }) : t('students.noPlan')}</p>
          {can('payments') && <SubscriptionActions student={student} />}
        </section>
        {can('payments') && (
          <section>
            <h2>{t('nav.orders')}</h2>
            {mine(orders).length ? <OrderLinks orders={mine(orders)} /> : <p className="muted">{t('empty.orders')}</p>}
          </section>
        )}
        <section>
          <h2>{t('students.results')}</h2>
          {mine(attempts).length === 0 && <p className="muted">{t('students.noResults')}</p>}
          <ul className="activity">
            {mine(attempts).map((a) => <li key={a.id}><span>{pick(exams.find((e) => e.id === a.examId).title)}: <strong>{formatNumber(a.percent)}%</strong></span><time dateTime={a.submittedAt}>{formatDate(a.submittedAt)}</time></li>)}
          </ul>
        </section>
        <section>
          <h2>{t('nav.certificates')}</h2>
          {mine(certificates).length === 0 && <p className="muted">{t('empty.certificates')}</p>}
          <ul className="activity">
            {mine(certificates).map((c) => <li key={c.number}><span>{pick(courses.find((x) => x.id === c.courseId).title)}: {c.number}{c.revokedAt && ` (${t('status.cancelled')})`}</span><time dateTime={c.completedAt}>{formatDate(c.completedAt)}</time></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
