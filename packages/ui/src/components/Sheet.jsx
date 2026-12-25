import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const CLOSE_AFTER = 90; // pixels dragged down

/** A menu that rises from the bottom edge. Closes by its button, the backdrop, Escape or dragging its top down. */
export default function Sheet({ open, onClose, title, titleId, closeLabel, children }) {
  const ref = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.style.translate = '';
      dialog.showModal();
      // Otherwise the close button opens with a focus ring around it.
      dialog.querySelector('h2').focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const slideAway = async () => {
    const dialog = ref.current;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await dialog.animate({ translate: '0 100%' }, { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished
        .then((animation) => { dialog.style.translate = '0 100%'; animation.cancel(); }, () => {});
    }
    onClose();
  };

  const start = (event) => {
    if (event.target.closest('button')) return;
    drag.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event) => {
    if (drag.current !== null) ref.current.style.translate = `0 ${Math.max(0, event.clientY - drag.current)}px`;
  };
  const end = (event) => {
    if (drag.current === null) return;
    const distance = event.clientY - drag.current;
    drag.current = null;
    if (event.type === 'pointerup' && distance > CLOSE_AFTER) slideAway();
    else ref.current.style.translate = '';
  };

  return (
    <dialog
      ref={ref}
      className="dt-dialog dt-sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && slideAway()}
    >
      {open && (
        <div className="dt-sheet__panel">
          <div className="dt-sheet__head" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
            <h2 id={titleId} tabIndex={-1}>{title}</h2>
            <button type="button" className="dt-icon-button" onClick={slideAway} aria-label={closeLabel}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="dt-sheet__body">{children}</div>
        </div>
      )}
    </dialog>
  );
}
