import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const variantClass = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  outline: 'btn-outline',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
};

const Button = ({
  children,
  variant = 'primary',
  loading = false,
  icon: Icon,
  className,
  type = 'button',
  ...props
}) => {
  return (
    <button type={type} className={clsx(variantClass[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
};

export default Button;
