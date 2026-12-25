import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-react';
import { getSections, useCatalog } from '@drtein/data';
import { Dialog, Field, PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { ConfirmButton, Failure } from '../components/actions.jsx';
import RecordForm from '../components/RecordForm.jsx';
import { notify } from '../components/Toast.jsx';
import { useOptions } from '../components/labels.js';
import { isUsed, moveRecord, removeRecord, saveRecord } from '../services/contentService.js';

const toClock = (seconds) => (seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '');
const checkClock = (value) => (/^\d{1,3}:[0-5]\d$/.test(value) && value !== '0:00' ? null : 'clock');
const toSeconds = (clock) => clock.split(':').reduce((total, part) => total * 60 + Number(part), 0);

const FIELDS = {
  sections: [{ name: 'title', type: 'bilingual' }],
  lessons: [{ name: 'title', type: 'bilingual' }, { name: 'length', hint: 'length', rule: checkClock }, { name: 'videoId', optional: true, hint: 'videoId' }],
};

/** Edits one section or lesson over the list, so the place in the course stays in view. */
function EditDialog({ editing, onClose }) {
  const { t, pick } = useI18n();
  const catalog = useCatalog((c) => c);
  const { table, record } = editing ?? {};
  const save = async ({ length, ...values }) => {
    await saveRecord(table, table === 'lessons' ? { ...values, duration: toSeconds(length) } : values);
    notify('saved');
    onClose();
  };
  const remove = async () => {
    await removeRecord(table, record.id);
    onClose();
  };
  const locked = record?.id && isUsed(table, record.id, catalog);
  return (
    <Dialog open={Boolean(editing)} onClose={onClose} labelledBy="edit-title" closeLabel={t('common.close')}>
      {editing && (
        <div className="confirm">
          <h2 id="edit-title">{record.id ? pick(record.title) : t(`add.${table}`)}</h2>
          <RecordForm
            fields={FIELDS[table]} initial={{ ...record, length: toClock(record.duration) }} onSave={save}
            actions={record.id && !locked && <ConfirmButton label={t('common.delete')} title={t('common.deleteTitle', { name: pick(record.title) })} body={t('common.deleteBody')} change={remove} done="deleted" />}
          />
          {locked && <p className="muted">{t(`lessons.locked.${table}`)}</p>}
        </div>
      )}
    </Dialog>
  );
}

function RowTools({ table, record, first, last, onEdit, onMove }) {
  const { t, pick } = useI18n();
  const name = pick(record.title);
  return (
    <span className="row-tools">
      <button type="button" className="dt-icon-button" disabled={first} aria-label={t('lessons.up', { name })} onClick={() => onMove(table, record.id, -1)}><ArrowUp size={18} aria-hidden="true" /></button>
      <button type="button" className="dt-icon-button" disabled={last} aria-label={t('lessons.down', { name })} onClick={() => onMove(table, record.id, 1)}><ArrowDown size={18} aria-hidden="true" /></button>
      <button type="button" className="dt-icon-button" aria-label={t('lessons.edit', { name })} onClick={() => onEdit({ table, record })}><Pencil size={18} aria-hidden="true" /></button>
    </span>
  );
}

export default function LessonsPage() {
  const { t, pick, formatClock } = useI18n();
  const { records } = useOptions();
  const [params, setParams] = useSearchParams();
  const catalog = useCatalog((c) => c);
  const [editing, setEditing] = useState(null);
  const [failure, setFailure] = useState(null);
  const move = (...args) => moveRecord(...args).then(() => setFailure(null), (error) => setFailure(error.code ?? 'network'));
  const course = catalog.courses.find((c) => c.id === params.get('course')) ?? catalog.courses[0];
  const sections = getSections(course.id, catalog);
  return (
    <>
      <PageHead title={t('nav.lessons')} lead={t('leads.lessons')} />
      <div className="list-tools">
        <Field as="select" label={t('columns.course')} value={course.id} onChange={(e) => setParams({ course: e.target.value }, { replace: true })}>
          {records(catalog.courses).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
      </div>
      <Failure code={failure} />
      {sections.length === 0 && <p className="muted">{t('lessons.empty')}</p>}
      {sections.map((s, i) => (
        <section key={s.id} className="box lesson-section">
          <div className="lesson-row lesson-row--head">
            <h2>{pick(s.title)}</h2>
            <RowTools table="sections" record={catalog.sections.find((x) => x.id === s.id)} first={i === 0} last={i === sections.length - 1} onEdit={setEditing} onMove={move} />
          </div>
          <ol>
            {s.lessons.map((l, j) => (
              <li key={l.id} className="lesson-row">
                <span>{pick(l.title)}<small>{formatClock(l.duration)}</small></span>
                <RowTools table="lessons" record={l} first={j === 0} last={j === s.lessons.length - 1} onEdit={setEditing} onMove={move} />
              </li>
            ))}
          </ol>
          <button type="button" className="text-button" onClick={() => setEditing({ table: 'lessons', record: { sectionId: s.id } })}><Plus size={18} aria-hidden="true" />{t('add.lessons')}</button>
        </section>
      ))}
      <button type="button" className="btn btn-outline-primary" onClick={() => setEditing({ table: 'sections', record: { courseId: course.id } })}><Plus size={18} aria-hidden="true" />{t('add.sections')}</button>
      <EditDialog editing={editing} onClose={() => setEditing(null)} />
    </>
  );
}
