import { useCallback, useEffect, useMemo, useState } from 'react';
import { CloudOff, SearchX } from 'lucide-react';
import { StatusMessage } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import CourseCard from '../components/CourseCard.jsx';
import CoursePreview from '../components/CoursePreview.jsx';
import { listCourses } from '../services/courseService.js';

const normalise = (text) => text.normalize('NFC').toLowerCase().trim();

export default function CourseBrowser() {
  const { t, pick } = useI18n();
  const [state, setState] = useState({ status: 'loading' });
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(null);

  const load = useCallback(() => {
    let current = true;
    setState({ status: 'loading' });
    listCourses().then(
      (data) => current && setState({ status: 'ready', ...data }),
      () => current && setState({ status: 'error' }),
    );
    return () => { current = false; };
  }, []);
  useEffect(load, [load]);

  const visible = useMemo(() => {
    if (state.status !== 'ready') return [];
    const q = normalise(query);
    // Search both languages: doctors often type the English term on the Burmese site.
    return state.courses.filter((c) =>
      (category === 'all' || c.category === category) &&
      normalise([c.title.my, c.title.en, c.summary.my, c.summary.en].join(' ')).includes(q));
  }, [state, category, query]);

  const clear = () => { setCategory('all'); setQuery(''); };

  return (
    <section id="courses" className="section section--surface">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('courses.title')}</h2>
          <p>{t('courses.lead')}</p>
        </div>

        {state.status === 'loading' && (
          <div className="course-grid" role="status" aria-label={t('courses.loading')}>
            {[1, 2, 3].map((n) => <div key={n} className="course-card course-card--loading" />)}
          </div>
        )}

        {state.status === 'error' && (
          <StatusMessage role="alert" icon={CloudOff} title={t('courses.errorTitle')} body={t('courses.errorBody')} actionLabel={t('common.retry')} onAction={load} />
        )}

        {state.status === 'ready' && (
          <>
            <div className="course-tools">
              <div className="course-tools__search">
                <label htmlFor="course-search">{t('courses.search')}</label>
                <input id="course-search" type="search" className="form-control" value={query} placeholder={t('courses.searchPlaceholder')} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="chips" role="group" aria-label={t('courses.filter')}>
                {[{ id: 'all', name: t('courses.all') }, ...state.categories].map((c) => (
                  <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{pick(c.name)}</button>
                ))}
              </div>
            </div>
            <p className="course-count" aria-live="polite">{t('courses.count', { count: visible.length })}</p>
            {visible.length ? (
              <div className="course-grid">
                {visible.map((c) => (
                  <CourseCard key={c.id} course={c} category={state.categories.find((x) => x.id === c.category)} onPreview={setPreview} />
                ))}
              </div>
            ) : (
              <StatusMessage icon={SearchX} title={t('courses.emptyTitle')} body={t('courses.emptyBody')} actionLabel={t('courses.clear')} onAction={clear} />
            )}
          </>
        )}
      </div>
      <CoursePreview course={preview} onClose={() => setPreview(null)} />
    </section>
  );
}
