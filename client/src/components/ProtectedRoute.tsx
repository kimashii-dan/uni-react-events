import { Navigate, Outlet, useLocation } from 'react-router';
import Loader from './Loader';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loader />;
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
