export default function StatusOverview({ stats, pendingByPriority }) {
  // Overdue tasks are part of "pending", so they are separated to avoid double counting
  const segments = [
    { label: 'Completed', value: stats.completed, color: 'bg-emerald-500' },
    { label: 'Pending, on track', value: stats.pending - stats.overdue, color: 'bg-amber-400' },
    { label: 'Overdue', value: stats.overdue, color: 'bg-rose-500' },
  ];

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-semibold">Status overview</h2>

      <div
        className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-slate-100"
        aria-hidden="true"
      >
        {segments
          .filter((segment) => segment.value > 0)
          .map((segment) => (
            <div
              key={segment.label}
              className={segment.color}
              style={{ flexGrow: segment.value }}
            />
          ))}
      </div>

      <ul className="mt-4 space-y-2.5">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2.5 text-slate-600">
              <span className={`size-2.5 rounded-full ${segment.color}`} aria-hidden="true" />
              {segment.label}
            </span>
            <span className="font-semibold">{segment.value}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
        Unfinished tasks by priority
      </h3>
      <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
        {Object.entries(pendingByPriority).map(([priority, count]) => (
          <div key={priority} className="rounded-xl bg-slate-50 py-2">
            <dt className="text-xs text-slate-500">{priority}</dt>
            <dd className="text-lg font-semibold">{count}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
