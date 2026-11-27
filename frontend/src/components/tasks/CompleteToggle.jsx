import { Check } from 'lucide-react';
import useTaskActions from '../../hooks/useTaskActions.js';
import Spinner from '../ui/Spinner.jsx';

// Round checkbox that marks a task completed (or pending again)
export default function CompleteToggle({ task }) {
  const { changeStatus, busyIds } = useTaskActions();
  const done = task.status === 'Completed';
  const busy = busyIds.has(task.id);
  const label = done ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`;

  return (
    <button
      type="button"
      onClick={() => changeStatus(task, done ? 'Pending' : 'Completed')}
      disabled={busy}
      aria-label={label}
      title={done ? 'Mark as pending' : 'Mark as completed'}
      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
        done
          ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
          : 'border-slate-300 text-transparent hover:border-emerald-600 hover:text-emerald-600'
      }`}
    >
      {busy ? (
        <Spinner className="size-3.5 text-indigo-600" />
      ) : (
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      )}
    </button>
  );
}
