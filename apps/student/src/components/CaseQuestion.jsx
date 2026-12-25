import { useState } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { EcgStrip } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';

export default function CaseQuestion({ question }) {
  const { t, pick } = useI18n();
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);

  const right = choice === question.answer;
  const answerText = pick(question.options.find((o) => o.id === question.answer).text);

  const submit = (event) => {
    event.preventDefault();
    if (!choice) return setMissing(true);
    setChecked(true);
  };
  const restart = () => {
    setChoice(null);
    setChecked(false);
  };
  const optionState = (id) => {
    if (!checked) return '';
    if (id === question.answer) return ' is-right';
    return id === choice ? ' is-wrong' : '';
  };

  return (
    <form className="case" onSubmit={submit} aria-labelledby="case-title">
      <h2 id="case-title">{t('quiz.title')}</h2>
      <figure>
        <EcgStrip label={pick(question.curveLabel)} stElevation={2.6} />
        <figcaption>{t('quiz.ecgCaption')}</figcaption>
      </figure>
      <fieldset disabled={checked}>
        <legend>{pick(question.stem)}</legend>
        <div className="case__options">
          {question.options.map((o) => (
            <label key={o.id} className={`case__option${optionState(o.id)}`}>
              <input
                type="radio"
                name={question.id}
                value={o.id}
                checked={choice === o.id}
                onChange={() => { setChoice(o.id); setMissing(false); }}
              />
              <span>{pick(o.text)}</span>
              {checked && o.id === question.answer && <CircleCheck size={20} aria-hidden="true" />}
              {checked && o.id === choice && !right && <CircleX size={20} aria-hidden="true" />}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        {missing && <p className="case__missing">{t('quiz.choose')}</p>}
        {checked && (
          <div className="case__result">
            <p><strong>{right ? t('quiz.correct') : t('quiz.incorrect', { answer: answerText })}</strong></p>
            <p>{pick(question.explanation)}</p>
          </div>
        )}
      </div>
      {checked
        ? <button type="button" key="again" className="btn btn-outline-light" onClick={restart}>{t('quiz.again')}</button>
        : <button type="submit" key="check" className="btn btn-light">{t('quiz.check')}</button>}
    </form>
  );
}
