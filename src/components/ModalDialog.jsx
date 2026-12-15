import { useEffect, useRef } from 'react';

/**
 * Native modal <dialog>, driven by React state.
 *
 * showModal() gives us the inert page, focus containment, top layer, Esc /
 * back-gesture dismissal and focus return for free. closedby="any" adds
 * click-outside dismissal; browsers without it get the pointer fallback below.
 */
const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

const isOutside = (e, el) => {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

export default function ModalDialog({ open, onClose, labelledBy, className = '', children }) {
  const ref = useRef(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // React's autoFocus fires before showModal(), which then refocuses the first control; focus the intended one now.
      dialog.querySelector('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onClose?.();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const fallbackDismiss = supportsClosedBy
    ? {}
    : {
        onPointerDown: (e) => {
          pressedOutside.current = isOutside(e, ref.current);
        },
        onPointerUp: (e) => {
          if (pressedOutside.current && isOutside(e, ref.current)) ref.current.close();
        },
      };

  return (
    <dialog ref={ref} closedby="any" aria-labelledby={labelledBy} className={`modal ${className}`} {...fallbackDismiss}>
      {open ? children : null}
    </dialog>
  );
}
