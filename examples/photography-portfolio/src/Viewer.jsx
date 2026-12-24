import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'kubai-icons-react/line';
import Picture from './Picture.jsx';

/** One plate on its own. The arrow keys, the buttons and a sideways swipe turn the page; Escape closes. */
export default function Viewer({ plate, number, total, onClose, onTurn }) {
  const dialog = useRef(null);
  const start = useRef(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node.open) node.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      node.close();
    };
  }, []);

  return (
    <dialog
      className="viewer"
      ref={dialog}
      aria-labelledby="viewer-name"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onTurn(1);
        if (e.key === 'ArrowLeft') onTurn(-1);
      }}
      onPointerDown={(e) => (start.current = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null)}
      onPointerUp={(e) => {
        if (!start.current) return;
        const [dx, dy] = [e.clientX - start.current[0], e.clientY - start.current[1]];
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) onTurn(dx < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <div className="viewer-picture">
        <Picture plate={plate} sizes="(max-width: 48rem) 100vw, 62vw" eager data-viewer-picture="" />
      </div>
      <div className="viewer-text">
        <p className="viewer-count">
          Plate {number} of {total}
        </p>
        <h2 id="viewer-name">{plate.name}</h2>
        <p>{plate.note}</p>
        <p className="viewer-light">Light: {plate.light.toLowerCase()}</p>
      </div>
      <div className="viewer-keys">
        <button type="button" onClick={() => onTurn(-1)} aria-label="Previous plate">
          <ArrowLeft size={26} trigger="parent" />
        </button>
        <button type="button" onClick={() => onTurn(1)} aria-label="Next plate">
          <ArrowRight size={26} trigger="parent" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close" className="viewer-close">
          <X size={26} trigger="parent" />
        </button>
      </div>
    </dialog>
  );
}
