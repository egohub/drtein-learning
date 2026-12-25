import { useRef, useState } from 'react';
import { Field } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { Failure } from './actions.jsx';

const LANGS = ['my', 'en'];
const digits = (text) => text.replace(/[\u1040-\u1049]/g, (d) => d.charCodeAt(0) - 0x1040).replace(/[,\s]/g, '');
const isEmpty = (value) => !String(value ?? '').trim();

/** Error keys by input name. A field in two languages has two inputs: title.my and title.en. */
function findErrors(field, value, values) {
  const { name, type, optional, min, max, rule } = field;
  if (type === 'bilingual') {
    const needed = !optional || LANGS.some((l) => !isEmpty(value?.[l]));
    return Object.fromEntries(LANGS.filter((l) => needed && isEmpty(value?.[l])).map((l) => [`${name}.${l}`, ['required']]));
  }
  if (isEmpty(value)) return optional ? {} : { [name]: ['required'] };
  if (type === 'number') {
    const n = Number(digits(String(value)));
    if (!Number.isInteger(n) || n < min || n > max) return { [name]: ['range', { min, max }] };
  }
  const problem = rule?.(typeof value === 'string' ? value.trim() : value, values);
  return problem ? { [name]: [problem] } : {};
}

function clean({ type }, value) {
  if (type === 'bilingual') return isEmpty(value?.my) && isEmpty(value?.en) ? undefined : { my: value.my.trim(), en: value.en.trim() };
  if (type === 'number') return isEmpty(value) ? null : Number(digits(String(value)));
  return typeof value === 'string' ? value.trim() : value;
}

/**
 * A form drawn from a list of fields: { name, type, optional, hint, when(values), ... } where type is
 * text (default), textarea, bilingual (with `long` for several lines), number (min, max), date or select
 * (options). Labels come from fields.<name> in the translations.
 *
 * `children(form)` draws anything the list can't; `check(values)` returns its errors in the same shape.
 */
export default function RecordForm({ fields, initial, onSave, submitLabel, children, check, actions }) {
  const { t } = useI18n();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);
  const formRef = useRef(null);

  const visible = fields.filter((f) => !f.when || f.when(values));
  const validate = (next) => Object.assign({}, ...fields.filter((f) => !f.when || f.when(next)).map((f) => findErrors(f, next[f.name], next)), check?.(next));
  const set = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // Errors already on screen clear as soon as they're fixed. New ones wait for the submit.
    if (Object.keys(errors).length) {
      const now = validate(next);
      setErrors(Object.fromEntries(Object.keys(errors).filter((k) => now[k]).map((k) => [k, now[k]])));
    }
  };
  const errorText = (name) => errors[name] && t(`errors.${errors[name][0]}`, errors[name][1]);

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const found = validate(values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) {
      [...formRef.current.elements].find((e) => found[e.name])?.focus();
      return;
    }
    setSending(true);
    try {
      await onSave({ ...values, ...Object.fromEntries(visible.map((f) => [f.name, clean(f, values[f.name])])) });
      setSending(false);
    } catch (error) {
      setSending(false);
      setFailure(error.code ?? 'network');
    }
  };

  const draw = (field) => {
    const { name, type = 'text', long, options, optional, hint, readOnly } = field;
    const label = `${t(`fields.${name}`)}${optional ? ` (${t('common.optional')})` : ''}`;
    if (type === 'bilingual') {
      return (
        <fieldset key={name} className="bilingual">
          <legend>{label}</legend>
          {hint && <p className="field__hint">{t(`hints.${hint}`)}</p>}
          {LANGS.map((l) => (
            <Field key={l} name={`${name}.${l}`} lang={l} as={long ? 'textarea' : 'input'} rows={long ? 3 : undefined} label={t(`common.lang.${l}`)}
              value={values[name]?.[l] ?? ''} onChange={(e) => set(name, { my: '', en: '', ...values[name], [l]: e.target.value })} error={errorText(`${name}.${l}`)} />
          ))}
        </fieldset>
      );
    }
    const shared = { name, label, readOnly, hint: hint && t(`hints.${hint}`), error: errorText(name), value: values[name] ?? '', onChange: (e) => set(name, e.target.value) };
    if (type === 'select') {
      return (
        <Field key={name} as="select" {...shared} disabled={readOnly}>
          {!options.some((o) => o.value === (values[name] ?? '')) && <option value="">{t('common.choose')}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
      );
    }
    if (type === 'textarea') return <Field key={name} as="textarea" rows={4} {...shared} />;
    return <Field key={name} type={type === 'number' ? 'text' : type} inputMode={type === 'number' ? 'numeric' : undefined} autoComplete="off" {...shared} />;
  };

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="record-form">
      {visible.map(draw)}
      {children?.({ values, set, errorText })}
      <Failure code={failure} />
      <div className="record-form__actions">
        <button type="submit" className="btn btn-primary" aria-disabled={sending}>{sending ? t('common.saving') : submitLabel ?? t('common.save')}</button>
        {actions}
      </div>
    </form>
  );
}
