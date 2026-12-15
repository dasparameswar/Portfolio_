import ModalDialog from './ModalDialog';
import { CHAPTERS } from '../data/chapters';

export default function SceneNoteDialog({ index, onClose }) {
  const ch = index == null ? null : CHAPTERS[index];

  return (
    <ModalDialog open={ch != null} onClose={onClose} labelledBy="scene-note-title" className="max-w-lg">
      {ch && (
        <div className="p-7">
          <div className="flex items-start justify-between gap-4">
            <p className="act-tag" style={{ '--act': ch.tint }}>
              Act {ch.num} <span className="text-[var(--dim)]">/ {ch.label}</span>
            </p>
            <form method="dialog">
              <button className="icon-btn" aria-label="Close" data-autofocus>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </form>
          </div>
          <h1 id="scene-note-title" className="mt-4 text-[length:var(--step-2)] text-[var(--paper)]">
            {ch.noteTitle}
          </h1>
          <p className="lead mt-3">{ch.noteBody}</p>
          {ch.noteLink && (
            <a href={ch.noteLink.url} target="_blank" rel="noopener noreferrer" className="btn mt-6">
              {ch.noteLink.label}
            </a>
          )}
        </div>
      )}
    </ModalDialog>
  );
}
