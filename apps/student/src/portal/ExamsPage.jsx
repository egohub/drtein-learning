import { Link } from 'react-router';
import { ClipboardList } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { useDemo } from '../services/demoStore.js';
import { attemptsLeft, listExams } from '../services/examService.js';
import { Empty, PageHead, Tag } from './parts.jsx';

export default function ExamsPage() {
  const { t, pick } = useI18n();
  const enrolled = useDemo((s) => s.enrolled);
  const attempts = useDemo((s) => s.attempts);
  const running = useDemo((s) => s.exam);
  const mine = listExams().filter((e) => enrolled[e.courseId]);
  return (
    <>
      <PageHead title={t('portal.nav.exams')} lead={t('exams.lead')} />
      {mine.length === 0 && <Empty icon={ClipboardList} title={t('exams.empty')} to="/courses" action={t('hero.browse')} />}
      {mine.map((exam) => {
        const left = attemptsLeft(exam, attempts);
        const passed = attempts.some((a) => a.examId === exam.id && a.passed);
        const open = running?.examId === exam.id;
        return (
          <article key={exam.id} className="box box--row">
            <div>
              <h2>{pick(exam.title)}</h2>
              <p className="muted">{t('exams.facts', { count: exam.count, minutes: exam.minutes, percent: exam.passPercent })}</p>
              <p className="tags">
                {passed && <Tag tone="good">{t('exams.passed')}</Tag>}
                {open && <Tag tone="wait">{t('exams.running')}</Tag>}
                <span className="muted">{t('exams.left', { count: left })}</span>
              </p>
            </div>
            <Link to={`/learn/exams/${exam.id}`} className="btn btn-primary">{open ? t('exams.resume') : t('exams.open')}</Link>
          </article>
        );
      })}
    </>
  );
}
