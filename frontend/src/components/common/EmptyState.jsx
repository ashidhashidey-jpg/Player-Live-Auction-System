import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-400">
      <Icon className="h-7 w-7" />
    </div>
    <div>
      <p className="font-display font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 text-sm text-ink-soft max-w-sm">{description}</p>}
    </div>
    {action}
  </div>
);

export default EmptyState;
