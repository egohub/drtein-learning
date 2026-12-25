import { Link } from 'react-router';
import { ClipboardCheck } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { useDemo } from '../services/demoStore.js';
import { findExam } from '../services/examService.js';
import { Empty, PageHead, Tag } from './parts.jsx';

export default function ResultsPage() {
  const { t, pick, formatDate, formatNumber } = useI18n();
  const attempts = useDemo((s) => s.attempts);
  return (
    <>
      <PageHead title={t('portal.nav.results')} lead={t('results.lead')} />
      {attempts.length === 0 && <Empty icon={ClipboardCheck} title={t('results.empty')} to="/learn/exams" action={t('results.toExams')} />}
      <ul className="link-list">
        {attempts.map((a) => (
          <li key={a.id}>
            <Link to={`/learn/results/${a.id}`}>
              <strong className="link-list__lead">{formatNumber(a.percent)}%</strong>
              <span>{pick(findExam(a.examId).title)}<br /><small>{formatDate(a.submittedAt)}</small></span>
              <Tag tone={a.passed ? 'good' : 'bad'}>{a.passed ? t('exams.passed') : t('exams.failed')}</Tag>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
