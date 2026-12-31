import { X } from 'lucide-react';

export function Modal({ title, children, onClose, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/45 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={title} className={`rise-in my-auto w-full rounded-lg border border-ink/10 bg-paper p-5 shadow-2xl sm:p-7 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className="grid size-9 place-items-center rounded-md text-ink/60 hover:bg-ink/5"><X size={18} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}