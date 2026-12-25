import { Link, useNavigate, useParams } from 'react-router';
import { hasAccess, useStudent } from '@drtein/data';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import LessonPlayer from '../components/LessonPlayer.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { certificateNeeds } from '../services/certificateService.js';
import { findCourseOfLesson, getLessons, recordTime } from '../services/studentService.js';
import { DEMO_CLOCK } from '../services/video/index.js';
import NoAccess from './NoAccess.jsx';

/** After a finished lesson: the next lesson, then the exam, then back to the course. */
function NextStep({ course, lessons, lesson }) {
  const { t, pick } = useI18n();
  const done = useStudent((s) => s.done);
  const attempts = useStudent((s) => s.attempts);
  if (!done[lesson.id]) return null;

  const next = lessons.slice(lessons.indexOf(lesson) + 1).find((l) => !done[l.id]) ?? lessons.find((l) => !done[l.id]);
  const { exam, examPassed } = certificateNeeds(course.id, { done, attempts });
  let step = { to: `/learn/course/${course.id}`, label: t('lessonPage.toCourse') };
  if (next) step = { to: `/learn/lesson/${next.id}`, label: t('lessonPage.next', { lesson: pick(next.title) }) };
  else if (exam && !examPassed) step = { to: `/learn/exams/${exam.id}`, label: t('lessonPage.toExam') };
  return (
    <div className="next-step" role="status">
      <p>{next ? t('lessonPage.done') : t('lessonPage.allDone')}</p>
      <Link to={step.to} className="btn btn-primary">{step.label}</Link>
    </div>
  );
}

export default function LessonPage() {
  const { t, pick } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const course = findCourseOfLesson(id);
  const position = useStudent((s) => s.position);
  const done = useStudent((s) => s.done);
  const owned = useStudent((s) => Boolean(course && hasAccess(s, course.id)));
  if (!course) return <NotFoundPage />;
  if (!owned) return <NoAccess course={course} />;

  const lessons = getLessons(course.id);
  const lesson = lessons.find((l) => l.id === id);
  return (
    <>
      <PageHead title={pick(lesson.title)} back={{ to: `/learn/course/${course.id}`, label: pick(course.title) }} />
      <LessonPlayer lessons={lessons} activeId={id} onSelect={(next) => navigate(`/learn/lesson/${next}`, { state: { keepScroll: true } })} title={pick(course.title)} curve={course.curve} progress={{ position, done, record: recordTime }} />
      <NextStep course={course} lessons={lessons} lesson={lesson} />
      <p className="fine-print">{t('lesson.demoNote', { rate: DEMO_CLOCK })}</p>
    </>
  );
}
