import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shows the page only when logged in, otherwise sends the person to /login
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
