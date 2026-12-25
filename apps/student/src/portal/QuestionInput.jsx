import { useI18n } from '@drtein/i18n';

/** One exam question of any type. Multiple select keeps a list; the others keep one string. */
export default function QuestionInput({ question, value, onChange }) {
  const { t, pick } = useI18n();
  const { id, type, stem } = question;

  if (type === 'short') {
    return (
      <div className="question">
        <label htmlFor={id} className="question__stem">{pick(stem)}</label>
        <input id={id} className="form-control" value={value ?? ''} onChange={(e) => onChange(e.target.value)} autoComplete="off" placeholder={t('exams.shortHint')} />
      </div>
    );
  }

  const multiple = type === 'multiple';
  const chosen = multiple ? value ?? [] : [value];
  const options = type === 'boolean' ? ['true', 'false'].map((o) => ({ id: o, label: t(`exams.${o}`) })) : question.options.map((o) => ({ id: o.id, label: pick(o.text) }));
  const toggle = (option) => {
    if (!multiple) return onChange(option);
    return onChange(chosen.includes(option) ? chosen.filter((o) => o !== option) : [...chosen, option]);
  };
  return (
    <fieldset className="question">
      <legend className="question__stem">{pick(stem)}</legend>
      {multiple && <p className="muted">{t('exams.multipleHint')}</p>}
      {options.map((o) => (
        <label key={o.id} className="question__option">
          <input type={multiple ? 'checkbox' : 'radio'} name={id} checked={chosen.includes(o.id)} onChange={() => toggle(o.id)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
