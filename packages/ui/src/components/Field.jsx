import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Labelled input with its hint and error tied to it for screen readers. `error` is the finished text.
 * `as` can be 'textarea' or 'select'; a select gets its options as children.
 */
export default function Field({ label, hint, error, type = 'text', as: Control = 'input', showLabel, children, ...input }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === 'password';
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  const kind = Control === 'input' ? { type: secret && shown ? 'text' : type } : {};
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field__box">
        <Control {...input} {...kind} id={id} className={Control === 'select' ? 'form-select' : 'form-control'} aria-invalid={Boolean(error)} aria-describedby={described || undefined}>
          {children}
        </Control>
        {secret && (
          <button type="button" className="dt-icon-button" aria-label={showLabel} aria-pressed={shown} onClick={() => setShown(!shown)}>
            {shown ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}
