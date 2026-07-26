import { forwardRef, useState } from 'react';
import clsx from 'clsx';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(
  ({ label, error, hint, type = 'text', icon: Icon, className, containerClassName, ...props }, ref) => {
    const [show, setShow] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (show ? 'text' : 'password') : type;

    return (
      <div className={clsx('mb-4', containerClassName)}>
        {label && <label className="label">{label}</label>}
        <div className="relative">
          {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />}
          <input
            ref={ref}
            type={inputType}
            className={clsx('input', Icon && 'pl-10', isPassword && 'pr-10', error && 'border-pink-400', className)}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShow((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink-soft"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="mt-1.5 text-xs font-medium text-pink-500">{error}</p>}
        {!error && hint && <p className="mt-1.5 text-xs text-ink-faint">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
