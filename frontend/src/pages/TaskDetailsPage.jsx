import { ArrowLeft, Check, Pencil, RotateCcw, SearchX, Trash2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/ui/Alert.jsx';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import buttonStyles from '../components/ui/buttonStyles.js';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageLoader from '../components/ui/PageLoader.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import useFetch from '../hooks/useFetch.js';
import useTaskActions from '../hooks/useTaskActions.js';
import { getErrorMessage } from '../services/api.js';
import { getTask } from '../services/taskService.js';
import { STATUSES } from '../utils/constants.js';
import { describeDeadline, formatDate, formatDateTime } from '../utils/date.js';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{children}</dd>
    </div>
  );
}

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { openEdit, requestDelete, changeStatus, busyIds, version } = useTaskActions();
  const {
    data: task,
    error,
    loading,
    retry,
  } = useFetch((signal) => getTask(id, signal), id, version);
  useDocumentTitle(task?.title ?? 'Task details');

  // "default" means this page was opened directly, so there is nowhere to go back to
  const goBack = () => (location.key === 'default' ? navigate('/tasks') : navigate(-1));

  if (loading) return <PageLoader label="Loading task…" />;

  if (!task) {
    const missing = [400, 404].includes(error.response?.status);
    if (!missing) return <ErrorState message={getErrorMessage(error)} onRetry={retry} />;
    return (
      <div className="card">
        <EmptyState
          icon={SearchX}
          title="Task not found"
          message="It may have been deleted, or the link is incorrect."
          action={
            <Link to="/tasks" className={buttonStyles()}>
              Back to all tasks
            </Link>
          }
        />
      </div>
    );
  }

  const done = task.status === 'Completed';
  const busy = busyIds.has(task.id);

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={goBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </button>

      {error && <Alert className="mb-4">Could not refresh: {getErrorMessage(error)}</Alert>}

      <article className="card p-5 sm:p-8">
        <div className="flex flex-wrap gap-2">
          <StatusBadge task={task} />
          <PriorityBadge priority={task.priority} />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight break-words">{task.title}</h1>
        <p className="mt-3 text-sm leading-7 break-words whitespace-pre-wrap text-slate-600">
          {task.description || 'No description was added for this task.'}
        </p>

        <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <Detail label="Deadline">
            {task.deadline ? (
              <>
                {formatDate(task.deadline)}
                {!done && (
                  <span className={`ml-2 ${task.isOverdue ? 'text-rose-600' : 'text-slate-500'}`}>
                    ({describeDeadline(task)})
                  </span>
                )}
              </>
            ) : (
              'No deadline'
            )}
          </Detail>
          <Detail label="Status">
            <select
              aria-label="Change status"
              value={task.status}
              onChange={(event) => changeStatus(task, event.target.value)}
              disabled={busy}
              className="input !w-44 !py-2"
            >
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </Detail>
          <Detail label="Created at">{formatDateTime(task.createdAt)}</Detail>
          <Detail label="Last updated">{formatDateTime(task.updatedAt)}</Detail>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            icon={done ? RotateCcw : Check}
            loading={busy}
            onClick={() => changeStatus(task, done ? 'Pending' : 'Completed')}
          >
            {done ? 'Mark as pending' : 'Mark as completed'}
          </Button>
          <Button variant="secondary" icon={Pencil} onClick={() => openEdit(task)}>
            Edit task
          </Button>
          <Button
            variant="dangerOutline"
            icon={Trash2}
            className="sm:ml-auto"
            onClick={() =>
              requestDelete(task, { onDeleted: () => navigate('/tasks', { replace: true }) })
            }
          >
            Delete
          </Button>
        </div>
      </article>
    </div>
  );
}
