import { useLocation } from 'react-router-dom';
import { Bell, ChevronRight, Menu } from 'lucide-react';

const pageNames = {
  '/users': 'User accounts',
  '/access': 'Access control',
  '/profile': 'My profile',
//   '/sessions': 'Sessions',
};

export function Topbar({ onMenu }) {
  const location = useLocation();
  const title = pageNames[location.pathname] || 'Operations overview';
  return (
    <header className="flex h-[76px] items-center justify-between border-b border-ink/10 bg-paper/90 px-5 sm:px-8 lg:px-10">
      <div className="flex items-center gap-3">
        <button aria-label="Open navigation" onClick={onMenu} className="grid size-10 place-items-center rounded-md border border-ink/10 bg-white lg:hidden"><Menu size={18} /></button>
        <div className="flex items-center gap-2 text-sm"><span className="hidden text-ink/40 sm:inline">Fieldwork</span><ChevronRight size={14} className="hidden text-ink/30 sm:block" /><span className="font-semibold">{title}</span></div>
      </div>
      <button title="Notifications" aria-label="Notifications" className="grid size-10 place-items-center rounded-md text-ink/50 transition hover:bg-white hover:text-ink"><Bell size={18} strokeWidth={1.8} /></button>
    </header>
  );
}