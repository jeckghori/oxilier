import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'ADMIN':
      return <Navigate to="/admin" replace />;
    case 'USER':
      return <Navigate to="/stores" replace />;
    case 'STORE_OWNER':
      return <Navigate to="/owner" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}
