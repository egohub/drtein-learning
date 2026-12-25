import { Link } from 'react-router';
import { UserRound } from 'lucide-react';
import { usePageTitle, useRequest } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { CourseRequestState } from '../components/CourseGrid.jsx';
import { listInstructors } from '../services/courseService.js';

export default function InstructorsPage() {
  const { t, pick } = useI18n();
  usePageTitle(t('meta.title'), t('footer.instructors'));
  const { status, data, retry } = useRequest(listInstructors);
  return (
    <section className="section section--page">
      <div className="container-xl">
        <div className="section__head">
          <h1>{t('footer.instructors')}</h1>
          <p>{t('instructors.lead')}</p>
        </div>
        <CourseRequestState status={status} retry={retry} />
        {status === 'ready' && data.map((person) => (
          <article key={person.id} className="instructor">
            <div className="instructor__photo"><UserRound size={56} strokeWidth={1.5} aria-hidden="true" /></div>
            <div>
              <h2>{pick(person.name)}</h2>
              {person.degrees && <p className="instructor__degrees">{person.degrees}</p>}
              <p>{person.bio ? pick(person.bio) : t('instructors.bioPending')}</p>
              <h3>{t('instructors.teaches')}</h3>
              <ul className="instructor__courses">
                {person.courses.map((c) => (
                  <li key={c.id}>
                    <Link to={`/courses/${c.slug}`}>{pick(c.title)}</Link>
                    {c.status === 'soon' && <span>{t('courses.soon')}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
