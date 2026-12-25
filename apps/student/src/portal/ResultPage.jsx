import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { CircleCheck, CircleX, CloudOff } from 'lucide-react';
import { useStudent } from '@drtein/data';
import { PageHead, Progress, StatusMessage, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { attemptsLeft, findExam, isAnswered, loadPaper, reviewOf, topicScores } from '../services/examService.js';

function Review({ question, number }) {
  const { t, pick } = useI18n();
  const { type, given, right } = question;
  const label = (id) => {
    if (type === 'boolean') return t(`exams.${id}`);
    return type === 'short' ? id : pick(question.options.find((o) => o.id === id)?.text) ?? id;
  };
  const list = (value) => [value].flat().map(label).join(', ');
  const correct = type === 'short' ? question.answer[0] : question.answer;
  const Icon = right ? CircleCheck : CircleX;
  return (
    <li className={right ? 'review is-right' : 'review is-wrong'}>
      <h3><Icon size={20} aria-hidden="true" /><span><span className="visually-hidden">{right ? t('results.right') : t('results.wrong')} </span>{t('results.question', { number })} {pick(question.stem)}</span></h3>
      <dl>
        <dt>{t('results.yours')}</dt><dd>{isAnswered(given) ? list(given) : t('results.blank')}</dd>
        {!right && <><dt>{t('results.correct')}</dt><dd>{list(correct)}</dd></>}
      </dl>
      <p>{pick(question.explanation)}</p>
    </li>
  );
}

function Answers({ attempt }) {
  const { t, pick } = useI18n();
  const { status, data: paper, retry } = useRequest(useCallback(() => loadPaper(attempt.id), [attempt.id]));
  if (status === 'loading') return <div className="portal__loading" role="status" aria-label={t('portal.loading')}><span /><span /><span /></div>;
  if (status === 'error') return <StatusMessage role="alert" icon={CloudOff} title={t('results.failed')} body={t('courses.errorBody')} actionLabel={t('common.retry')} onAction={retry} />;
  return (
    <>
      <h2>{t('results.topics')}</h2>
      <ul className="topics">
        {topicScores(attempt, paper).map((s) => (
          <li key={s.id}><span>{pick(s.name)}</span><Progress percent={Math.round((s.right / s.total) * 100)} label={pick(s.name)} /><span>{t('results.topicScore', { right: s.right, total: s.total })}</span></li>
        ))}
      </ul>
      <h2>{t('results.review')}</h2>
      <ol className="reviews">{reviewOf(attempt, paper).map((q, i) => <Review key={q.id} question={q} number={i + 1} />)}</ol>
    </>
  );
}

export default function ResultPage() {
  const { t, pick, formatNumber, formatDate } = useI18n();
  const { id } = useParams();
  const attempts = useStudent((s) => s.attempts);
  const certificates = useStudent((s) => s.certificates);
  const attempt = attempts.find((a) => a.id === id);
  if (!attempt) return <NotFoundPage />;

  const exam = findExam(attempt.examId);
  const left = attemptsLeft(exam, attempts);
  const certificate = certificates.find((c) => c.courseId === exam.courseId);
  let next = null;
  if (attempt.passed) {
    next = certificate
      ? { to: `/learn/certificates/${certificate.number}`, label: t('results.toCertificate'), note: t('results.certificateReady') }
      : { to: `/learn/course/${exam.courseId}`, label: t('results.toLessons'), note: t('results.lessonsLeft') };
  } else if (left > 0) next = { to: `/learn/exams/${exam.id}`, label: t('results.retake'), note: t('exams.left', { count: left }) };

  return (
    <>
      <PageHead title={pick(exam.title)} back={{ to: '/learn/results', label: t('portal.nav.results') }} />
      <div className={attempt.passed ? 'score is-passed' : 'score'}>
        <p className="score__number">{formatNumber(attempt.percent)}%</p>
        <div>
          <h2>{attempt.passed ? t('exams.passed') : t('exams.failed')}</h2>
          <p>{t('results.summary', { right: attempt.right.length, total: attempt.items.length, percent: exam.passPercent })}</p>
          <p className="muted">{formatDate(attempt.submittedAt)}</p>
        </div>
      </div>
      {next && <div className="next-step"><p>{next.note}</p><Link to={next.to} className="btn btn-primary">{next.label}</Link></div>}
      <Answers attempt={attempt} />
    </>
  );
}
