import { useId } from 'react';

// Label + input/select/textarea + error message, wired up for screen readers.
export default function FormField({
  label,
  error,
  hint,
  as: Control = 'input',
  endAdornment,
  className = '',
  children,
  ...props
}) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <Control
          id={id}
          className={`input ${error ? 'input-error' : ''} ${endAdornment ? 'pr-11' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          {...props}
        >
          {children}
        </Control>
        {endAdornment && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{endAdornment}</div>
        )}
      </div>
      {(error || hint) && (
        <p
          id={messageId}
          className={`mt-1.5 text-xs ${error ? 'text-rose-600' : 'text-slate-500'}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
