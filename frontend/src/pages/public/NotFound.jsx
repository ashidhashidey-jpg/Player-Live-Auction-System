import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../../components/common/Button';

const NotFound = () => (
  <div className="flex min-h-[80vh] flex-col items-center justify-center px-5 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-400">
      <Compass className="h-8 w-8" />
    </div>
    <p className="mt-6 font-mono text-sm font-semibold tracking-widest text-primary-400">ERROR 404</p>
    <h1 className="mt-2 font-display text-3xl font-bold text-ink">This page was never up for auction</h1>
    <p className="mt-3 max-w-sm text-sm text-ink-soft">
      The page you're looking for doesn't exist or may have been moved. Let's get you back on track.
    </p>
    <Link to="/" className="mt-6">
      <Button variant="primary">Back to home</Button>
    </Link>
  </div>
);

export default NotFound;
