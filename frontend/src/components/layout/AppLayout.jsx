import { Menu, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import TaskProvider from '../../context/TaskProvider.jsx';
import useTaskActions from '../../hooks/useTaskActions.js';
import Button from '../ui/Button.jsx';
import Logo from '../ui/Logo.jsx';
import MobileMenu from './MobileMenu.jsx';
import Sidebar from './Sidebar.jsx';

function MobileHeader({ onOpenMenu }) {
  const { openCreate } = useTaskActions();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
      <button
        type="button"
        onClick={onOpenMenu}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>
      <Logo />
      <Button onClick={openCreate} className="!px-2.5 !py-2" aria-label="Add task">
        <Plus className="size-5" />
      </Button>
    </header>
  );
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <TaskProvider>
      <div className="min-h-dvh bg-slate-50/70">
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 lg:block">
          <Sidebar />
        </aside>

        {menuOpen && <MobileMenu onClose={closeMenu} />}

        <div className="lg:pl-64">
          <MobileHeader onOpenMenu={() => setMenuOpen(true)} />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </TaskProvider>
  );
}
