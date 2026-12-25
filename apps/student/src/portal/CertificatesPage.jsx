import { Link } from 'react-router';
import { Award, Check, ChevronRight, Circle } from 'lucide-react';
import { accessibleIds, useStudent } from '@drtein/data';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { certificateNeeds } from '../services/certificateService.js';
import { findCourse } from '../services/studentService.js';

const Need = ({ met, children }) => <li>{met ? <Check size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}{children}</li>;

export default function CertificatesPage() {
  const { t, pick, formatDate } = useI18n();
  const certificates = useStudent((s) => s.certificates);
  const state = useStudent((s) => s);
  const done = useStudent((s) => s.done);
  const attempts = useStudent((s) => s.attempts);
  const waiting = accessibleIds(state).filter((id) => !certificates.some((c) => c.courseId === id));
  return (
    <>
      <PageHead title={t('portal.nav.certificates')} lead={t('certificates.lead')} />
      <ul className="link-list">
        {certificates.map((c) => (
          <li key={c.number}><Link to={`/learn/certificates/${c.number}`}><Award size={20} aria-hidden="true" /><span>{pick(findCourse(c.courseId).title)}<br /><small>{c.number} · {c.revokedAt ? t('certificates.revoked') : formatDate(c.completedAt)}</small></span><ChevronRight size={18} aria-hidden="true" /></Link></li>
        ))}
      </ul>
      {waiting.map((id) => {
        const { lessonsDone, exam, examPassed } = certificateNeeds(id, { done, attempts });
        return (
          <section key={id} className="box">
            <h2>{pick(findCourse(id).title)}</h2>
            {exam ? (
              <ul className="needs">
                <Need met={lessonsDone}><Link to={`/learn/course/${id}`}>{t('certificates.needLessons')}</Link></Need>
                <Need met={examPassed}><Link to={`/learn/exams/${exam.id}`}>{t('certificates.needExam')}</Link></Need>
              </ul>
            ) : <p className="muted">{t('certificates.noExam')}</p>}
          </section>
        );
      })}
    </>
  );
}
