import { Link } from 'react-router-dom';

const TABS = [
  { status: 'all', label: 'All', path: '/tasks' },
  { status: 'pending', label: 'Pending', path: '/tasks/pending' },
  { status: 'completed', label: 'Completed', path: '/tasks/completed' },
  { status: 'overdue', label: 'Overdue', path: '/tasks/overdue' },
];

// Status filter. Search, priority and sorting are kept when switching tabs.
export default function StatusTabs({ active, search }) {
  return (
    <nav
      aria-label="Filter by status"
      className="mb-4 flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 sm:w-fit"
    >
      {TABS.map(({ status, label, path }) => (
        <Link
          key={status}
          to={{ pathname: path, search }}
          aria-current={status === active ? 'page' : undefined}
          className={`flex-1 rounded-lg px-2.5 py-2 text-center text-sm font-medium transition sm:flex-none sm:px-4 ${
            status === active
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
