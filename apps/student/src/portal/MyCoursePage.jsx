import { Link, useParams } from 'react-router';
import { Award, BookOpen, ChevronRight, CircleCheck, CirclePlay, ClipboardList } from 'lucide-react';
import { hasAccess, useStudent } from '@drtein/data';
import { PageHead, Progress } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { certificateNeeds } from '../services/certificateService.js';
import { courseProgress, findCourse, getEbooks, getSections } from '../services/studentService.js';
import NoAccess from './NoAccess.jsx';

export default function MyCoursePage() {
  const { t, pick, formatClock } = useI18n();
  const { id } = useParams();
  const course = findCourse(id);
  const owned = useStudent((s) => hasAccess(s, id));
  const done = useStudent((s) => s.done);
  const attempts = useStudent((s) => s.attempts);
  const certificate = useStudent((s) => s.certificates.find((c) => c.courseId === id));
  if (!course) return <NotFoundPage />;
  if (!owned) return <NoAccess course={course} />;

  const { finished, total, percent, next } = courseProgress(id, done);
  const { exam, examPassed } = certificateNeeds(id, { done, attempts });
  const more = [
    ...getEbooks().filter((b) => b.courseId === id).map((b) => ({ to: `/learn/ebooks/${b.id}`, icon: BookOpen, title: pick(b.title), note: t('myCourses.ebook') })),
    ...(exam ? [{ to: `/learn/exams/${exam.id}`, icon: ClipboardList, title: pick(exam.title), note: examPassed ? t('exams.passed') : t('myCourses.examNote', { percent: exam.passPercent }) }] : []),
    ...(certificate ? [{ to: `/learn/certificates/${certificate.number}`, icon: Award, title: t('myCourses.certificate'), note: certificate.number }] : []),
  ];

  return (
    <>
      <PageHead title={pick(course.title)} lead={pick(course.summary)} back={{ to: '/learn/my-courses', label: t('portal.nav.my-courses') }} />
      <div className="course-status">
        <div>
          <p>{t('lesson.courseProgress', { total, done: finished })}</p>
          <Progress percent={percent} label={t('lesson.progress')} />
        </div>
        {next && <Link to={`/learn/lesson/${next.id}`} className="btn btn-primary">{percent === 100 ? t('lesson.replay') : t('myCourses.continue')}</Link>}
      </div>
      <h2>{t('courses.curriculum')}</h2>
      {total === 0 && <p>{t('course.curriculumPending')}</p>}
      {getSections(id).map((section, _, all) => (
        <section key={section.id}>
          {all.length > 1 && <h3>{pick(section.title)}</h3>}
          <ul className="link-list">
        {section.lessons.map((l) => (
          <li key={l.id}>
            <Link to={`/learn/lesson/${l.id}`}>
              {done[l.id] ? <CircleCheck size={20} aria-hidden="true" /> : <CirclePlay size={20} aria-hidden="true" />}
              <span>{pick(l.title)}</span>
              <small>{done[l.id] ? t('lesson.done') : formatClock(l.duration)}</small>
            </Link>
          </li>
        ))}
          </ul>
        </section>
      ))}
      {more.length > 0 && (
        <>
          <h2>{t('myCourses.also')}</h2>
          <ul className="link-list">
            {more.map(({ to, icon: Icon, title, note }) => (
              <li key={to}><Link to={to}><Icon size={20} aria-hidden="true" /><span>{title}</span><small>{note}</small><ChevronRight size={18} aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
