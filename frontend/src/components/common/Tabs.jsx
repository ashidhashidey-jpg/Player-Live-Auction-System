import clsx from 'clsx';

const Tabs = ({ tabs, active, onChange }) => (
  <div className="flex gap-1 rounded-xl bg-primary-50 p-1 w-fit">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        onClick={() => onChange(tab.value)}
        className={clsx(
          'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
          active === tab.value ? 'bg-white text-primary-700 shadow-sm' : 'text-ink-soft hover:text-ink'
        )}
      >
        {tab.label}
        {typeof tab.count === 'number' && (
          <span className="ml-1.5 text-xs text-ink-faint">({tab.count})</span>
        )}
      </button>
    ))}
  </div>
);

export default Tabs;
