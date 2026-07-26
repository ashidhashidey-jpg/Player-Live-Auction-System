import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export const Spinner = ({ className, size = 'h-6 w-6' }) => (
  <Loader2 className={clsx(size, 'animate-spin text-primary-500', className)} />
);

export const PageSpinner = ({ label = 'Loading…' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-24">
    <Spinner size="h-8 w-8" />
    <p className="text-sm text-ink-soft">{label}</p>
  </div>
);

export const Skeleton = ({ className }) => <div className={clsx('skeleton', className)} />;

export const SkeletonCard = () => (
  <div className="card space-y-3">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-7 w-1/2" />
  </div>
);

export const SkeletonTableRow = ({ cols = 4 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <Skeleton className="h-4 w-full" />
      </td>
    ))}
  </tr>
);
