import { useState } from 'react';
import { PRIORITIES, STATUSES } from '../../utils/constants.js';
import { fromDateInput, toDateInput } from '../../utils/date.js';
import { validateTask } from '../../utils/validation.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';

export default function TaskForm({
  task,
  saving,
  serverError,
  serverFieldErrors,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const initialDeadline = toDateInput(task?.deadline);
  const [values, setValues] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    deadline: initialDeadline,
    priority: task?.priority ?? 'Medium',
    status: task?.status ?? 'Pending',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({
      ...values,
      title: values.title.trim(),
      // Keep the exact original time if the date was not changed
      deadline:
        task && values.deadline === initialDeadline
          ? task.deadline
          : fromDateInput(values.deadline),
    });
  };

  const fieldError = (name) => errors[name] || serverFieldErrors[name];
  const isPast = values.deadline && values.deadline < toDateInput(new Date());

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && <Alert>{serverError}</Alert>}

      <FormField
        label="Task title *"
        name="title"
        value={values.title}
        onChange={handleChange}
        error={fieldError('title')}
        placeholder="e.g. Prepare project presentation"
        maxLength={120}
        required
        data-autofocus
      />
      <FormField
        as="textarea"
        label="Description"
        name="description"
        value={values.description}
        onChange={handleChange}
        error={fieldError('description')}
        placeholder="Add any useful details"
        rows={4}
        maxLength={2000}
        hint={`${values.description.length}/2000 characters`}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          type="date"
          label="Deadline"
          name="deadline"
          value={values.deadline}
          onChange={handleChange}
          error={fieldError('deadline')}
          hint={isPast && values.status === 'Pending' ? 'Past date: shows as overdue' : undefined}
          min="2000-01-01"
          max="2100-12-31"
          className={task ? 'sm:col-span-2' : ''}
        />
        <FormField
          as="select"
          label="Priority"
          name="priority"
          value={values.priority}
          onChange={handleChange}
          error={fieldError('priority')}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </FormField>
        {task && (
          <FormField
            as="select"
            label="Status"
            name="status"
            value={values.status}
            onChange={handleChange}
            error={fieldError('status')}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </FormField>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
