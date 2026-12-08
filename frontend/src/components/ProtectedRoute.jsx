import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles }) {
  const { token, role } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/" replace state={{ from: location }} />;
  if (roles && !roles.includes(role)) {
    const destination = role === 'agent' ? '/agent' : role === 'customer' ? '/my-parcels' : '/access-denied';
    return <Navigate to={destination} replace />;
  }
  return <Outlet />;
}
