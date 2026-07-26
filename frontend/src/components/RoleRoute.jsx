import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { PageSpinner } from './common/Skeleton';

/** Usage: <Route element={<RoleRoute allow={['admin']} />}>...</Route> */
const RoleRoute = ({ allow = [] }) => {
  const { user, loading } = useAuth();

  if (loading) return <PageSpinner />;

  if (!allow.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default RoleRoute;
