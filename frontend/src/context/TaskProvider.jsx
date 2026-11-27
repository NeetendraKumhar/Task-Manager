import { useCallback, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import TaskFormModal from '../components/tasks/TaskFormModal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { getErrorMessage } from '../services/api.js';
import * as taskService from '../services/taskService.js';
import { TaskContext } from './taskContext.js';

// Shares task actions (create, edit, delete, complete) with every page.
export default function TaskProvider({ children }) {
  // Pages refetch their data whenever this number changes
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState(null); // null | { task?: Task }
  const [deletion, setDeletion] = useState(null); // null | { task, onDeleted }
  const [deleting, setDeleting] = useState(false);
  const [busyIds, setBusyIds] = useState(() => new Set());

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const openCreate = useCallback(() => setForm({}), []);
  const openEdit = useCallback((task) => setForm({ task }), []);
  const requestDelete = useCallback(
    (task, { onDeleted } = {}) => setDeletion({ task, onDeleted }),
    []
  );

  const setBusy = (id, busy) =>
    setBusyIds((current) => {
      const next = new Set(current);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });

  const changeStatus = useCallback(
    async (task, status) => {
      setBusy(task.id, true);
      try {
        await taskService.updateTaskStatus(task.id, status);
        toast.success(
          status === 'Completed' ? 'Task marked as completed' : 'Task moved back to pending'
        );
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setBusy(task.id, false);
        refresh();
      }
    },
    [refresh]
  );

  const confirmDelete = async () => {
    const { task, onDeleted } = deletion;
    setDeleting(true);
    try {
      await taskService.deleteTask(task.id);
      toast.success('Task deleted');
      setDeletion(null);
      // A page that leaves after deleting does not need to refetch
      if (onDeleted) onDeleted();
      else refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setDeletion(null);
      refresh();
    } finally {
      setDeleting(false);
    }
  };

  const value = useMemo(
    () => ({ version, busyIds, openCreate, openEdit, requestDelete, changeStatus }),
    [version, busyIds, openCreate, openEdit, requestDelete, changeStatus]
  );

  return (
    <TaskContext.Provider value={value}>
      {children}

      {form && (
        <TaskFormModal
          task={form.task}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}

      {deletion && (
        <ConfirmDialog
          title="Delete this task?"
          message={`"${deletion.task.title}" will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete task"
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setDeletion(null)}
        />
      )}
    </TaskContext.Provider>
  );
}
