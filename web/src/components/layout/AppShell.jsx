import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { Topbar } from './Topbar.jsx';

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      <div className="min-w-0">
        <Topbar onMenu={() => setMenuOpen((open) => !open)} />
        <main className="mx-auto w-full max-w-[1440px] px-5 pb-12 pt-8 sm:px-8 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}