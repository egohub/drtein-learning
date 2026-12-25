import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useI18n } from '@drtein/i18n';

/** Labelled input with its hint and error tied to it for screen readers. `error` is a key under auth.errors. */
export default function Field({ label, hint, error, type = 'text', ...input }) {
  const { t } = useI18n();
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === 'password';
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field__box">
        <input {...input} id={id} type={secret && shown ? 'text' : type} className="form-control" aria-invalid={Boolean(error)} aria-describedby={described || undefined} />
        {secret && (
          <button type="button" className="dt-icon-button" aria-label={t('auth.showPassword')} aria-pressed={shown} onClick={() => setShown(!shown)}>
            {shown ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field__error">{t(`auth.errors.${error}`)}</p>}
    </div>
  );
}
