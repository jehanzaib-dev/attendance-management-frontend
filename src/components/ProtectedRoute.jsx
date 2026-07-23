import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui/Spinner';

export function ProtectedRoute() {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) return <Spinner centered />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) return <Spinner centered />;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return <Outlet />;
}
