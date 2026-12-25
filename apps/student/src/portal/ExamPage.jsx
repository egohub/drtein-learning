import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Clock } from 'lucide-react';
import { Dialog } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { useDemo } from '../services/demoStore.js';
import { attemptsLeft, findExam, isAnswered, questionsOf, saveAnswer, startExam, submitExam } from '../services/examService.js';
import { findCourse } from '../services/studentService.js';
import NoAccess from './NoAccess.jsx';
import { PageHead } from './parts.jsx';
import QuestionInput from './QuestionInput.jsx';

function Intro({ exam }) {
  const { t, pick } = useI18n();
  const attempts = useDemo((s) => s.attempts);
  const left = attemptsLeft(exam, attempts);
  return (
    <>
      <PageHead title={pick(exam.title)} back={{ to: '/learn/exams', label: t('portal.nav.exams') }} />
      <div className="box exam-intro">
        <ul>
          <li>{t('exams.rules.count', { count: exam.count })}</li>
          <li>{t('exams.rules.time', { minutes: exam.minutes })}</li>
          <li>{t('exams.rules.pass', { percent: exam.passPercent })}</li>
          <li>{t('exams.rules.leave')}</li>
        </ul>
        <p>{t('exams.left', { count: left })}</p>
        {left > 0
          ? <button type="button" className="btn btn-primary" onClick={() => startExam(exam.id)}>{t('exams.start')}</button>
          : <Link to="/learn/results" className="btn btn-primary">{t('exams.toResults')}</Link>}
      </div>
      <p className="fine-print">{t('exams.sampleNote')}</p>
    </>
  );
}

/** Counts down to the deadline by the clock, so leaving the page or reloading doesn't stop the time. */
function useSecondsLeft(deadline, onEnd) {
  const remaining = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    const tick = () => {
      const now = remaining();
      setSeconds(now);
      if (now === 0) {
        clearInterval(timer);
        end.current();
      }
    };
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline]);
  return seconds;
}

function Running({ exam, attempt }) {
  const { t, pick, formatNumber, formatClock } = useI18n();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const heading = useRef(null);
  const questions = useMemo(() => questionsOf(attempt.items), [attempt.items]);

  const finish = () => {
    const id = submitExam();
    if (id) navigate(`/learn/results/${id}`, { replace: true });
  };
  const seconds = useSecondsLeft(attempt.deadline, finish);
  const question = questions[index];
  const missing = questions.filter((q) => !isAnswered(attempt.answers[q.id])).length;
  const last = index === questions.length - 1;
  const goTo = (i) => {
    setIndex(i);
    heading.current.focus();
  };

  return (
    <>
      <PageHead title={pick(exam.title)} />
      <div className="exam-bar">
        <p ref={heading} tabIndex={-1}>{t('exams.position', { number: index + 1, total: questions.length })}</p>
        <p className={seconds <= 60 ? 'exam-bar__time is-short' : 'exam-bar__time'} role="timer"><Clock size={18} aria-hidden="true" />{formatClock(seconds)}</p>
      </div>
      <p className="visually-hidden" role="status">{seconds <= 60 && t('exams.oneMinute')}</p>
      <div className="box">
        <QuestionInput key={question.id} question={question} value={attempt.answers[question.id]} onChange={(value) => saveAnswer(question.id, value)} />
      </div>
      <div className="exam-move">
        <button type="button" className="btn btn-outline-primary" disabled={index === 0} onClick={() => goTo(index - 1)}>{t('exams.previous')}</button>
        {last
          ? <button type="button" className="btn btn-primary" onClick={() => setConfirming(true)}>{t('exams.submit')}</button>
          : <button type="button" className="btn btn-primary" onClick={() => goTo(index + 1)}>{t('exams.next')}</button>}
      </div>
      <nav className="exam-map" aria-label={t('exams.map')}>
        {questions.map((q, i) => (
          <button key={q.id} type="button" className={isAnswered(attempt.answers[q.id]) ? 'is-answered' : ''} aria-current={i === index || undefined} aria-label={t(isAnswered(attempt.answers[q.id]) ? 'exams.mapAnswered' : 'exams.mapOpen', { number: i + 1 })} onClick={() => goTo(i)}>{formatNumber(i + 1)}</button>
        ))}
      </nav>
      <Dialog open={confirming} onClose={() => setConfirming(false)} labelledBy="submit-title" closeLabel={t('common.close')}>
        <div className="confirm">
          <h2 id="submit-title">{t('exams.confirmTitle')}</h2>
          <p>{missing ? t('exams.confirmMissing', { count: missing }) : t('exams.confirmBody')}</p>
          <div className="confirm__actions">
            <button type="button" className="btn btn-outline-primary" onClick={() => setConfirming(false)}>{t('exams.keepGoing')}</button>
            <button type="button" className="btn btn-primary" onClick={finish}>{t('exams.submit')}</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

export default function ExamPage() {
  const exam = findExam(useParams().id);
  const running = useDemo((s) => s.exam);
  const owned = useDemo((s) => Boolean(exam && s.enrolled[exam.courseId]));
  if (!exam) return <NotFoundPage />;
  if (!owned) return <NoAccess course={findCourse(exam.courseId)} />;
  return running?.examId === exam.id ? <Running exam={exam} attempt={running} /> : <Intro exam={exam} />;
}
