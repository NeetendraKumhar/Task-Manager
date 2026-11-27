import { CircleCheck, Clock, Inbox, PartyPopper, Plus, SearchX } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import StatusTabs from '../components/tasks/StatusTabs.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import TaskFilters from '../components/tasks/TaskFilters.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PageLoader from '../components/ui/PageLoader.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import useFetch from '../hooks/useFetch.js';
import useTaskActions from '../hooks/useTaskActions.js';
import { getErrorMessage } from '../services/api.js';
import { getTasks } from '../services/taskService.js';
import { PRIORITIES, SORT_OPTIONS } from '../utils/constants.js';

const VIEWS = {
  all: {
    title: 'All Tasks',
    empty: {
      icon: Inbox,
      title: 'No tasks yet',
      message: 'Create your first task to get started.',
    },
  },
  pending: {
    title: 'Pending Tasks',
    empty: { icon: Clock, title: 'Nothing pending', message: 'You are all caught up.' },
  },
  completed: {
    title: 'Completed Tasks',
    empty: {
      icon: CircleCheck,
      title: 'No completed tasks',
      message: 'Tasks you finish will be listed here.',
    },
  },
  overdue: {
    title: 'Overdue Tasks',
    empty: {
      icon: PartyPopper,
      title: 'No overdue tasks',
      message: 'Great work. Nothing has slipped past its deadline.',
    },
  },
};

export default function TasksPage({ status }) {
  const view = VIEWS[status];
  useDocumentTitle(view.title);
  const { openCreate, version } = useTaskActions();

  // Filters live in the URL, so they survive a refresh and can be bookmarked
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') ?? '';
  const priorityParam = searchParams.get('priority');
  const priority = PRIORITIES.includes(priorityParam) ? priorityParam : '';
  const sortParam = searchParams.get('sort');
  const sort = Object.hasOwn(SORT_OPTIONS, sortParam ?? '') ? sortParam : 'newest';

  const { sortBy, order } = SORT_OPTIONS[sort];
  const query = {
    status,
    sortBy,
    order,
    ...(priority && { priority }),
    ...(search.trim() && { search: search.trim().slice(0, 120) }),
  };

  const {
    data: tasks,
    error,
    loading,
    retry,
  } = useFetch((signal) => getTasks(query, signal), JSON.stringify(query), version);

  const updateFilter = (name, value) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true }
    );
  };

  const hasFilters = Boolean(search.trim() || priority);
  const clearFilters = () => {
    setSearchParams(sort === 'newest' ? {} : { sort }, { replace: true });
  };

  let content;
  if (loading) {
    content = <PageLoader label="Loading tasks…" />;
  } else if (!tasks) {
    content = <ErrorState message={getErrorMessage(error)} onRetry={retry} />;
  } else if (tasks.length === 0) {
    content = (
      <div className="card">
        {hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No matching tasks"
            message="Try a different search term or priority."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            {...view.empty}
            action={
              (status === 'all' || status === 'pending') && (
                <Button icon={Plus} onClick={openCreate}>
                  New task
                </Button>
              )
            }
          />
        )}
      </div>
    );
  } else {
    content = (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    );
  }

  const count = tasks?.length;

  return (
    <>
      <PageHeader
        title={view.title}
        subtitle={
          count === undefined
            ? 'Fetching your tasks'
            : `${count} ${count === 1 ? 'task' : 'tasks'}${hasFilters ? ' matching your filters' : ''}`
        }
        action={
          <Button icon={Plus} onClick={openCreate}>
            New task
          </Button>
        }
      />
      <StatusTabs active={status} search={searchParams.toString()} />
      <TaskFilters search={search} priority={priority} sort={sort} onChange={updateFilter} />

      {error && tasks && (
        <Alert className="mb-4">
          Could not refresh: {getErrorMessage(error)}{' '}
          <button type="button" onClick={retry} className="font-semibold underline">
            Retry
          </button>
        </Alert>
      )}

      {content}
    </>
  );
}
