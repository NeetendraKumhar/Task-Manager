import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import ErrorState from '../ui/ErrorState.jsx';
import PageLoader from '../ui/PageLoader.jsx';

export default function ProtectedRoute() {
  const { status, signedOut, message, retry } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <PageLoader fullScreen label="Signing you in…" />;

  if (status === 'error') {
    return (
      <main className="mx-auto max-w-lg px-4 pt-24">
        <ErrorState message={message} onRetry={retry} />
      </main>
    );
  }

  if (status === 'guest') {
    // Remember the requested page, except after a deliberate logout
    const from = signedOut ? undefined : `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}
