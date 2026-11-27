import {
  CircleCheck,
  Clock,
  LayoutDashboard,
  ListTodo,
  LogOut,
  TriangleAlert,
  User,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import Avatar from '../ui/Avatar.jsx';
import Logo from '../ui/Logo.jsx';

const MAIN_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'All Tasks', icon: ListTodo },
  { to: '/tasks/pending', label: 'Pending Tasks', icon: Clock },
  { to: '/tasks/completed', label: 'Completed Tasks', icon: CircleCheck },
  { to: '/tasks/overdue', label: 'Overdue Tasks', icon: TriangleAlert },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

function SidebarLink({ to, label, icon: Icon, onNavigate }) {
  return (
    <NavLink to={to} end className={linkClass} onClick={onNavigate}>
      <Icon className="size-[1.15rem]" aria-hidden="true" />
      {label}
    </NavLink>
  );
}

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white px-4 py-5">
      <div className="px-2">
        <Logo />
      </div>

      <nav aria-label="Main" className="mt-8 flex flex-1 flex-col gap-1">
        {MAIN_LINKS.map((link) => (
          <SidebarLink key={link.to} {...link} onNavigate={onNavigate} />
        ))}

        <hr className="my-3 border-slate-200" />

        <SidebarLink to="/profile" label="Profile" icon={User} onNavigate={onNavigate} />
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="size-[1.15rem]" aria-hidden="true" />
          Logout
        </button>
      </nav>

      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
        <Avatar name={user.name} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>
      </div>
    </div>
  );
}
