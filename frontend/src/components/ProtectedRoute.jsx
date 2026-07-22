import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ textAlign: 'center', marginTop: 60 }}>Loading...</p>;

  // No authenticated user + no valid token -> force redirect to /login
  if (!user) return <Navigate to="/login" replace />;

  return children;
}
