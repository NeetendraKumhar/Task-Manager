import { Link } from 'react-router-dom';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
};

export default function StatCard({ label, value, icon: Icon, tone, to }) {
  return (
    <Link
      to={to}
      className="card flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-card-hover sm:p-5"
    >
      <div>
        <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      </div>
      <span className={`rounded-xl p-2.5 sm:p-3 ${TONES[tone]}`}>
        <Icon className="size-5 sm:size-6" aria-hidden="true" />
      </span>
    </Link>
  );
}
