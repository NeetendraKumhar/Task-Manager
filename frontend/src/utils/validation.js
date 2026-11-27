// Quick checks in the browser. The server validates everything again.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailError = (email) => {
  if (!email.trim()) return 'Email is required';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Please enter a valid email address';
  return null;
};

const passwordError = (password) => {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(password)) return 'Password must contain a letter';
  if (!/\d/.test(password)) return 'Password must contain a number';
  if (new TextEncoder().encode(password).length > 72) return 'Password is too long';
  return null;
};

// Removes empty entries so an empty object means "no errors"
const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, v]) => v));

export const validateLogin = ({ email, password }) =>
  compact({
    email: emailError(email),
    password: password ? null : 'Password is required',
  });

export const validateRegistration = ({ name, email, password, confirmPassword }) =>
  compact({
    name:
      name.trim().length < 2 || name.trim().length > 50
        ? 'Name must be between 2 and 50 characters'
        : null,
    email: emailError(email),
    password: passwordError(password),
    confirmPassword: password === confirmPassword ? null : 'Passwords do not match',
  });

export const validateTask = ({ title, deadline }) =>
  compact({
    title: title.trim() ? null : 'Task title is required',
    deadline:
      deadline && (deadline < '2000-01-01' || deadline > '2100-12-31')
        ? 'Choose a date between 2000 and 2100'
        : null,
  });
