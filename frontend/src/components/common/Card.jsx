import clsx from 'clsx';

export const Card = ({ children, className, accent, ...props }) => (
  <div className={clsx('card', accent && ['card-accent', accent], className)} {...props}>
    {children}
  </div>
);

/**
 * Stat card used across all three dashboards. `accent` selects the
 * role-colored top bar: 'card-accent--admin' | '--manager' | '--player'.
 */
export const StatCard = ({ label, value, icon: Icon, accent = 'card-accent--admin', suffix }) => (
  <Card accent={accent} className="flex items-center justify-between">
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-bold text-ink">
        {value}
        {suffix && <span className="ml-1 text-sm font-normal text-ink-soft">{suffix}</span>}
      </p>
    </div>
    {Icon && (
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
        <Icon className="h-5 w-5" />
      </div>
    )}
  </Card>
);

export default Card;
