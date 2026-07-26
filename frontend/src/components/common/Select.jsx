import { forwardRef } from 'react';
import clsx from 'clsx';

const Select = forwardRef(({ label, error, options = [], placeholder, className, ...props }, ref) => {
  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}
      <select ref={ref} className={clsx('input', error && 'border-pink-400', className)} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-pink-500">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
