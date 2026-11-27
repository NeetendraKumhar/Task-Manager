import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import PageLoader from '../ui/PageLoader.jsx';

// Login and registration are only for visitors who are not signed in.
export default function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <PageLoader fullScreen label="Signing you in…" />;

  if (status === 'authenticated') {
    return <Navigate to={location.state?.from || '/dashboard'} replace />;
  }

  return <Outlet />;
}
