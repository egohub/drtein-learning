import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** Native <dialog>: focus trapping, Escape and the inert background come from the browser. */
export default function Dialog({ open, onClose, labelledBy, closeLabel, variant = 'modal', children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dt-dialog dt-dialog--${variant}`}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      {open && (
        <div className="dt-dialog__panel">
          <button type="button" className="dt-icon-button dt-dialog__close" onClick={onClose} aria-label={closeLabel}>
            <X size={20} aria-hidden="true" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
