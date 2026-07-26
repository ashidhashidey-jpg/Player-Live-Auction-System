import { forwardRef } from 'react';
import clsx from 'clsx';

const TextArea = forwardRef(({ label, error, rows = 4, className, ...props }, ref) => {
  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}
      <textarea ref={ref} rows={rows} className={clsx('input resize-none', error && 'border-pink-400', className)} {...props} />
      {error && <p className="mt-1.5 text-xs font-medium text-pink-500">{error}</p>}
    </div>
  );
});

TextArea.displayName = 'TextArea';

export default TextArea;
