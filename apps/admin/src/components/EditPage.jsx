import { useNavigate, useParams } from 'react-router';
import { useCatalog } from '@drtein/data';
import { PageHead } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { isUsed, removeRecord, saveRecord } from '../services/contentService.js';
import { ConfirmButton } from './actions.jsx';
import RecordForm from './RecordForm.jsx';
import { notify } from './Toast.jsx';

const same = (record) => record;

/**
 * Adds or changes one record of a catalogue table. The id "new" adds. `toForm` and `toRecord` turn the
 * record into form values and back. `deletable` tables refuse while something still uses the record.
 */
export default function EditPage({ table, page = table, fields, blank, toForm = same, toRecord = same, nameOf, deletable, lead, children, check }) {
  const { t, pick } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const catalog = useCatalog((c) => c);
  const adding = id === 'new';
  const record = adding ? blank : catalog[table].find((r) => r.id === id);
  if (!record) return <NotFoundPage />;

  const list = `/${page}`;
  const name = adding ? t(`add.${table}`) : pick(nameOf?.(record) ?? record.title ?? record.name);
  const save = async (values) => {
    await saveRecord(table, toRecord(values));
    notify('saved');
    navigate(list);
  };
  const remove = async () => {
    await removeRecord(table, id);
    navigate(list);
  };
  const used = !adding && isUsed(table, id, catalog);
  return (
    <>
      <PageHead title={name} lead={lead} back={{ to: list, label: t(`nav.${page}`) }} />
      <RecordForm
        key={id} fields={fields} initial={toForm(record)} onSave={save} check={check}
        actions={deletable && !adding && !used && <ConfirmButton label={t('common.delete')} title={t('common.deleteTitle', { name })} body={t('common.deleteBody')} change={remove} done="deleted" />}
      >
        {children}
      </RecordForm>
      {deletable && used && <p className="muted">{t('errors.inUse')}</p>}
    </>
  );
}
