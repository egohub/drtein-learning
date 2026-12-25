import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SearchX } from 'lucide-react';
import { SegmentedControl, StatusMessage } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { CourseGrid, CourseRequestState } from '../components/CourseGrid.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useRequest } from '../hooks/useRequest.js';
import { listCourses } from '../services/courseService.js';

const PRICES = ['all', 'free', 'paid'];
const normalise = (text) => text.normalize('NFC').toLowerCase().trim();
const matchesPrice = (course, price) => price === 'all' || (course.access === 'free') === (price === 'free');

export default function CoursesPage() {
  const { t, pick } = useI18n();
  usePageTitle(t('meta.title'), t('courses.title'));
  const { status, data, retry } = useRequest(listCourses);

  // The filters live in the address, so a filtered list can be shared and survives the back button.
  // The search text doesn't: Safari limits how often a page may rewrite its address.
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const category = data?.categories.some((c) => c.id === params.get('specialty')) ? params.get('specialty') : 'all';
  const price = PRICES.includes(params.get('price')) ? params.get('price') : 'all';
  const setFilter = (name, value) =>
    setParams((current) => {
      if (value === 'all') current.delete(name);
      else current.set(name, value);
      return current;
    }, { replace: true, state: { keepScroll: true } });

  const visible = useMemo(() => {
    const q = normalise(query);
    // Search both languages: doctors often type the English term on the Burmese site.
    return (data?.courses ?? []).filter((c) =>
      (category === 'all' || c.category === category) && matchesPrice(c, price) &&
      normalise([c.title.my, c.title.en, c.summary.my, c.summary.en, c.categoryName.my, c.categoryName.en].join(' ')).includes(q));
  }, [data, category, price, query]);

  const clear = () => {
    setQuery('');
    setParams((current) => {
      current.delete('specialty');
      current.delete('price');
      return current;
    }, { replace: true, state: { keepScroll: true } });
  };

  return (
    <section className="section section--page section--surface">
      <div className="container-xl">
        <div className="section__head">
          <h1>{t('courses.title')}</h1>
          <p>{t('courses.lead')}</p>
        </div>

        <CourseRequestState status={status} retry={retry} />
        {status === 'ready' && (
          <>
            <div className="course-tools">
              <div className="course-tools__search">
                <label htmlFor="course-search">{t('courses.search')}</label>
                <input id="course-search" type="search" className="form-control" value={query} placeholder={t('courses.searchPlaceholder')} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="course-tools__filters">
                <div className="chips" role="group" aria-label={t('courses.filter')}>
                  {[{ id: 'all', name: t('courses.all') }, ...data.categories].map((c) => (
                    <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setFilter('specialty', c.id)}>{pick(c.name)}</button>
                  ))}
                </div>
                <SegmentedControl label={t('courses.priceFilter')} value={price} onChange={(value) => setFilter('price', value)} options={PRICES.map((value) => ({ value, label: t(`courses.prices.${value}`) }))} />
              </div>
            </div>
            <p className="course-count" aria-live="polite">{t('courses.count', { count: visible.length })}</p>
            {visible.length
              ? <CourseGrid courses={visible} headingLevel="h2" />
              : <StatusMessage icon={SearchX} title={t('courses.emptyTitle')} body={t('courses.emptyBody')} actionLabel={t('courses.clear')} onAction={clear} />}
          </>
        )}
      </div>
    </section>
  );
}
