import { useEffect, useSyncExternalStore } from 'react';
import { CircleCheck } from 'lucide-react';
import { useI18n } from '@drtein/i18n';

let message = null;
const listeners = new Set();
const set = (next) => {
  message = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Says that something worked. `key` is under `done`. Errors stay beside the form instead. */
export const notify = (key) => set({ key });

export default function Toast() {
  const { t } = useI18n();
  const current = useSyncExternalStore(subscribe, () => message);
  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => set(null), 4500);
    return () => clearTimeout(timer);
  }, [current]);
  return <div className="toast-area" role="status">{current && <p><CircleCheck size={20} aria-hidden="true" />{t(`done.${current.key}`)}</p>}</div>;
}
