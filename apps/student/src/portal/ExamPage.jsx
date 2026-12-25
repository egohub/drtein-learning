import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Clock } from 'lucide-react';
import { hasAccess, useStudent } from '@drtein/data';
import { Dialog, PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { FormFailure } from '../components/AuthPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { attemptsLeft, findExam, isAnswered, saveAnswer, startExam, submitExam } from '../services/examService.js';
import { findCourse } from '../services/studentService.js';
import NoAccess from './NoAccess.jsx';
import QuestionInput from './QuestionInput.jsx';

/** Runs one request at a time and keeps its error. */
function useSend() {
  const [state, setState] = useState({ sending: false, failure: null });
  const send = async (request) => {
    if (state.sending) return;
    setState({ sending: true, failure: null });
    try {
      await request();
    } catch (error) {
      setState({ sending: false, failure: error.code ?? 'network' });
    }
  };
  return { ...state, send };
}

function Intro({ exam }) {
  const { t, pick } = useI18n();
  const attempts = useStudent((s) => s.attempts);
  const left = attemptsLeft(exam, attempts);
  const { sending, failure, send } = useSend();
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
          ? <button type="button" className="btn btn-primary" onClick={() => send(() => startExam(exam.id))} aria-disabled={sending}>{sending ? t('auth.sending') : t('exams.start')}</button>
          : <Link to="/learn/results" className="btn btn-primary">{t('exams.toResults')}</Link>}
        <FormFailure code={failure} />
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
  const { questions } = attempt;
  const { sending, failure, send } = useSend();

  const finish = () => send(async () => {
    const id = await submitExam();
    if (id) navigate(`/learn/results/${id}`, { replace: true });
  });
  // When the time runs out, the dialog shows that the answers are on their way, or why they aren't.
  const seconds = useSecondsLeft(attempt.deadline, () => {
    setConfirming(true);
    finish();
  });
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
          <FormFailure code={failure} />
          <div className="confirm__actions">
            <button type="button" className="btn btn-outline-primary" onClick={() => setConfirming(false)}>{t('exams.keepGoing')}</button>
            <button type="button" className="btn btn-primary" onClick={finish} aria-disabled={sending}>{sending ? t('auth.sending') : t('exams.submit')}</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

export default function ExamPage() {
  const exam = findExam(useParams().id);
  const running = useStudent((s) => s.exam);
  const owned = useStudent((s) => Boolean(exam && hasAccess(s, exam.courseId)));
  if (!exam) return <NotFoundPage />;
  if (!owned) return <NoAccess course={findCourse(exam.courseId)} />;
  return running?.examId === exam.id ? <Running exam={exam} attempt={running} /> : <Intro exam={exam} />;
}
