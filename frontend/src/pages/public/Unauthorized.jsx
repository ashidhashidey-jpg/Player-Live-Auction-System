import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../../components/common/Button';
import useAuth from '../../hooks/useAuth';
import { dashboardPathForRole } from '../../utils/roleUtils';

const Unauthorized = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-5 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-sm font-semibold tracking-widest text-pink-500">ERROR 403</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">You don't have access to this page</h1>
      <p className="mt-3 max-w-sm text-sm text-ink-soft">
        Your account role doesn't permit viewing this section. If you think this is a mistake, contact your
        administrator.
      </p>
      <Link to={dashboardPathForRole(user?.role)} className="mt-6">
        <Button variant="primary">Back to my dashboard</Button>
      </Link>
    </div>
  );
};

export default Unauthorized;
