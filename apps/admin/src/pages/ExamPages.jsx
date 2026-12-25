import { useCatalog } from '@drtein/data';
import { Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';
import { STATUS_TONES, bothLanguages, useOptions } from '../components/labels.js';
import { usePeople } from '../services/peopleService.js';
import { passRate } from '../services/reportService.js';

export function ExamsPage() {
  const { t, pick, formatNumber } = useI18n();
  const { exams, courses } = useCatalog((c) => c);
  const { attempts } = usePeople();
  const of = (e) => attempts.filter((a) => a.examId === e.id);
  return (
    <ListPage
      page="exams" rows={exams} newTo="/exams/new" rowTo={(e) => `/exams/${e.id}`} searchText={(e) => bothLanguages(e.title)}
      columns={[
        { key: 'title', cell: (e) => pick(e.title) },
        { key: 'course', cell: (e) => pick(courses.find((c) => c.id === e.courseId).title) },
        { key: 'questions', end: true, cell: (e) => t('exams.drawn', { count: e.count, total: e.bank.length }) },
        { key: 'attempts', end: true, cell: (e) => formatNumber(of(e).length) },
        { key: 'passRate', end: true, cell: (e) => (of(e).length ? `${formatNumber(passRate(of(e)))}%` : t('common.none')) },
        { key: 'status', cell: (e) => <Tag tone={STATUS_TONES[e.status]}>{t(`status.${e.status}`)}</Tag> },
      ]}
    />
  );
}

function BankPicker({ values, set, errorText, questions, topics }) {
  const { t, pick } = useI18n();
  const { bank } = values;
  const toggle = (id) => set('bank', bank.includes(id) ? bank.filter((x) => x !== id) : [...bank, id]);
  return (
    <fieldset className="bank">
      <legend>{t('exams.bank')}</legend>
      <p className="field__hint">{t('exams.chosen', { count: bank.length })}</p>
      {topics.map((topic) => {
        const list = questions.filter((q) => q.topic === topic.id);
        return list.length > 0 && (
          <div key={topic.id}>
            <h3>{pick(topic.name)}</h3>
            {list.map((q) => <label key={q.id} className="choice"><input type="checkbox" name="bank" checked={bank.includes(q.id)} onChange={() => toggle(q.id)} /><span>{pick(q.stem)}</span></label>)}
          </div>
        );
      })}
      {errorText('bank') && <p className="field__error">{errorText('bank')}</p>}
    </fieldset>
  );
}

export function ExamEditPage() {
  const { options, records } = useOptions();
  const { courses, questions, topics } = useCatalog((c) => c);
  const usable = questions.filter((q) => q.status === 'active');
  return (
    <EditPage
      table="exams" blank={{ bank: [], count: '', minutes: '', passPercent: 60, maxAttempts: 3, status: 'draft' }}
      toForm={(e) => ({ ...e, bank: e.bank.filter((id) => usable.some((q) => q.id === id)) })}
      check={({ bank, count }) => (bank.length < Math.max(1, Number(count) || 0) ? { bank: ['bankTooSmall'] } : {})}
      fields={[
        { name: 'title', type: 'bilingual' },
        { name: 'courseId', type: 'select', options: records(courses) },
        { name: 'count', type: 'number', min: 1, max: 200, hint: 'count' },
        { name: 'minutes', type: 'number', min: 1, max: 300 },
        { name: 'passPercent', type: 'number', min: 1, max: 100 },
        { name: 'maxAttempts', type: 'number', min: 1, max: 20 },
        { name: 'status', type: 'select', options: options('status', ['draft', 'available']) },
      ]}
    >
      {(form) => <BankPicker {...form} questions={usable} topics={topics} />}
    </EditPage>
  );
}
