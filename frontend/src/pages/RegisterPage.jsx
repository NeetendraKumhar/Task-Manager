import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import PasswordField from '../components/ui/PasswordField.jsx';
import useAuth from '../hooks/useAuth.js';
import useAuthForm from '../hooks/useAuthForm.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateRegistration } from '../utils/validation.js';

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const { state } = useLocation();
  const { values, errors, formError, submitting, handleChange, handleSubmit } = useAuthForm({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validate: validateRegistration,
    submit: async ({ name, email, password }) => {
      await register({ name, email, password });
      toast.success('Account created. Welcome!');
    },
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={
        <>
          Already registered?{' '}
          <Link
            to="/login"
            state={state}
            className="font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <FormField
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          placeholder="Your name"
          maxLength={50}
          autoFocus
        />
        <FormField
          type="email"
          label="Email"
          name="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <PasswordField
          label="Password"
          name="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number"
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />
        <Button type="submit" loading={submitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
