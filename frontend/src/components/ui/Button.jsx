import buttonStyles from './buttonStyles.js';
import Spinner from './Spinner.jsx';

export default function Button({
  variant,
  loading = false,
  icon: Icon,
  className,
  children,
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Spinner className="size-4" />
      ) : (
        Icon && <Icon className="size-4" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
