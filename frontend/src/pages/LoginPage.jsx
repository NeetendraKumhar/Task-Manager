import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import PasswordField from '../components/ui/PasswordField.jsx';
import useAuth from '../hooks/useAuth.js';
import useAuthForm from '../hooks/useAuthForm.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateLogin } from '../utils/validation.js';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const { state } = useLocation();
  const { values, errors, formError, submitting, handleChange, handleSubmit } = useAuthForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    submit: login,
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your tasks."
      footer={
        <>
          New here?{' '}
          <Link
            to="/register"
            state={state}
            className="font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <FormField
          type="email"
          label="Email"
          name="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
          autoFocus
        />
        <PasswordField
          label="Password"
          name="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          placeholder="Your password"
        />
        <Button type="submit" loading={submitting} className="w-full">
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
