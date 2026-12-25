import { useParams } from 'react-router';
import { Plus, Trash2 } from 'lucide-react';
import { useCatalog } from '@drtein/demo';
import { Field, Tag } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import EditPage from '../components/EditPage.jsx';
import ListPage from '../components/ListPage.jsx';
import { STATUS_TONES, bothLanguages, useOptions } from '../components/labels.js';

const TYPES = ['single', 'multiple', 'boolean', 'short'];
const MAX_OPTIONS = 6;
const hasOptions = (type) => type === 'single' || type === 'multiple';

export function QuestionsPage() {
  const { t, pick } = useI18n();
  const { options, records } = useOptions();
  const { questions, topics } = useCatalog((c) => c);
  return (
    <ListPage
      page="questions" rows={questions} newTo="/questions/new" rowTo={(q) => `/questions/${q.id}`} searchText={(q) => bothLanguages(q.stem)}
      filters={[
        { name: 'topic', options: records(topics), matches: (q, v) => q.topic === v },
        { name: 'type', options: options('types', TYPES), matches: (q, v) => q.type === v },
        { name: 'status', options: options('status', ['active', 'retired']), matches: (q, v) => q.status === v },
      ]}
      columns={[
        { key: 'question', cell: (q) => pick(q.stem) },
        { key: 'topic', cell: (q) => pick(topics.find((x) => x.id === q.topic).name) },
        { key: 'type', cell: (q) => t(`types.${q.type}`) },
        { key: 'status', cell: (q) => <Tag tone={STATUS_TONES[q.status]}>{t(`status.${q.status}`)}</Tag> },
      ]}
    />
  );
}

const blankOption = () => ({ id: crypto.randomUUID().slice(0, 8), text: { my: '', en: '' } });

function OptionsEditor({ values, set, errorText }) {
  const { t } = useI18n();
  const { type, choices, right } = values;
  const change = (id, lang, text) => set('choices', choices.map((o) => (o.id === id ? { ...o, text: { ...o.text, [lang]: text } } : o)));
  const mark = (id) => {
    if (type === 'single') return set('right', [id]);
    return set('right', right.includes(id) ? right.filter((r) => r !== id) : [...right, id]);
  };
  return (
    <fieldset className="options-editor">
      <legend>{t('questions.options')}</legend>
      <p className="field__hint">{t(`questions.optionsHint.${type}`)}</p>
      {choices.map((o, i) => (
        <div key={o.id} className="option-row">
          <label className="option-row__right">
            <input type={type === 'single' ? 'radio' : 'checkbox'} name="right" checked={right.includes(o.id)} onChange={() => mark(o.id)} />
            <span>{t('questions.right')}<span className="visually-hidden"> {t('questions.optionNumber', { number: i + 1 })}</span></span>
          </label>
          {['my', 'en'].map((l) => (
            <Field key={l} name={`choice.${o.id}.${l}`} lang={l} label={t(`questions.optionIn.${l}`, { number: i + 1 })} value={o.text[l]} onChange={(e) => change(o.id, l, e.target.value)} error={errorText(`choice.${o.id}.${l}`)} />
          ))}
          {choices.length > 2 && <button type="button" className="dt-icon-button" aria-label={t('questions.removeOption', { number: i + 1 })} onClick={() => set('choices', choices.filter((x) => x.id !== o.id))}><Trash2 size={18} aria-hidden="true" /></button>}
        </div>
      ))}
      {errorText('right') && <p className="field__error">{errorText('right')}</p>}
      {choices.length < MAX_OPTIONS && <button type="button" className="text-button" onClick={() => set('choices', [...choices, blankOption()])}><Plus size={18} aria-hidden="true" />{t('questions.addOption')}</button>}
    </fieldset>
  );
}

function checkOptions({ type, choices, right }) {
  if (!hasOptions(type)) return {};
  const found = {};
  for (const o of choices) for (const l of ['my', 'en']) if (!o.text[l].trim()) found[`choice.${o.id}.${l}`] = ['required'];
  const marked = choices.filter((o) => right.includes(o.id)).length;
  if (!marked || (type === 'single' && marked !== 1)) found.right = ['noRightAnswer'];
  return found;
}

const toForm = (q) => ({
  ...q,
  choices: q.options ?? [blankOption(), blankOption(), blankOption(), blankOption()],
  right: hasOptions(q.type) ? [q.answer ?? []].flat() : [],
  truth: q.type === 'boolean' ? q.answer : '',
  accepted: q.type === 'short' ? q.answer.join('\n') : '',
});

function toRecord({ choices, right, truth, accepted, ...q }) {
  if (q.type === 'boolean') return { ...q, options: undefined, answer: truth };
  if (q.type === 'short') return { ...q, options: undefined, answer: accepted.split('\n').map((a) => a.trim()).filter(Boolean) };
  const kept = choices.filter((o) => right.includes(o.id)).map((o) => o.id);
  return { ...q, options: choices.map((o) => ({ ...o, text: { my: o.text.my.trim(), en: o.text.en.trim() } })), answer: q.type === 'single' ? kept[0] : kept };
}

export function QuestionEditPage() {
  const { options, records } = useOptions();
  const { id } = useParams();
  const topics = useCatalog((c) => c.topics);
  return (
    <EditPage
      table="questions" nameOf={(q) => q.stem} blank={{ type: 'single', status: 'active' }} toForm={toForm} toRecord={toRecord} check={checkOptions}
      fields={[
        // Past results depend on the type, so it can't change once the question exists.
        { name: 'type', type: 'select', options: options('types', TYPES), readOnly: id !== 'new' },
        { name: 'topic', type: 'select', options: records(topics) },
        { name: 'stem', type: 'bilingual', long: true },
        { name: 'truth', type: 'select', options: options('truth', ['true', 'false']), when: (v) => v.type === 'boolean' },
        { name: 'accepted', type: 'textarea', hint: 'accepted', when: (v) => v.type === 'short' },
        { name: 'explanation', type: 'bilingual', long: true },
        { name: 'status', type: 'select', options: options('status', ['active', 'retired']), hint: 'questionStatus' },
      ]}
    >
      {(form) => hasOptions(form.values.type) && <OptionsEditor {...form} />}
    </EditPage>
  );
}
