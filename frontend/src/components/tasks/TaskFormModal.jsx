import { useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage, getFieldErrors } from '../../services/api.js';
import * as taskService from '../../services/taskService.js';
import Modal from '../ui/Modal.jsx';
import TaskForm from './TaskForm.jsx';

// One modal for both creating (no task) and editing (task given).
export default function TaskFormModal({ task, onClose, onSaved }) {
  const isEditing = Boolean(task);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleSubmit = async (values) => {
    setSaving(true);
    setServerError(null);
    setServerFieldErrors({});
    try {
      if (isEditing) await taskService.updateTask(task.id, values);
      else await taskService.createTask(values);
      toast.success(isEditing ? 'Task updated' : 'Task created');
      onSaved();
    } catch (error) {
      setServerError(getErrorMessage(error));
      setServerFieldErrors(getFieldErrors(error));
      setSaving(false);
    }
  };

  return (
    <Modal title={isEditing ? 'Edit task' : 'Create a new task'} onClose={onClose} busy={saving}>
      <TaskForm
        task={task}
        saving={saving}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        submitLabel={isEditing ? 'Save changes' : 'Create task'}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}
