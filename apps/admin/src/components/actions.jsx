import { useState } from 'react';
import { Dialog } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { notify } from './Toast.jsx';

/** Runs one change at a time and keeps its error. `done` is the message to show when it worked. */
export function useAction() {
  const [state, setState] = useState({ busy: false, failure: null });
  const run = async (change, done) => {
    if (state.busy) return false;
    setState({ busy: true, failure: null });
    try {
      await change();
      setState({ busy: false, failure: null });
      notify(done);
      return true;
    } catch (error) {
      setState({ busy: false, failure: error.code ?? 'network' });
      return false;
    }
  };
  return { ...state, run };
}

export function Failure({ code }) {
  const { t } = useI18n();
  return <div role="alert">{code && <p className="auth__failure">{t(`errors.${code}`)}</p>}</div>;
}

/** A button that asks first. For changes that take something away from someone. */
export function ConfirmButton({ label, title, body, change, done, className = 'btn btn-outline-primary' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { busy, failure, run } = useAction();
  const confirm = async () => {
    if (await run(change, done)) setOpen(false);
  };
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="confirm-title" closeLabel={t('common.close')}>
        <div className="confirm">
          <h2 id="confirm-title">{title}</h2>
          <p>{body}</p>
          <Failure code={failure} />
          <div className="confirm__actions">
            <button type="button" className="btn btn-outline-primary" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
            <button type="button" className="btn btn-primary" onClick={confirm} aria-disabled={busy}>{busy ? t('common.saving') : label}</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
