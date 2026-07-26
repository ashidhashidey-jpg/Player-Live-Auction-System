import clsx from 'clsx';
import { initials } from '../../utils/formatters';

const sizeMap = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-16 w-16 text-lg', xl: 'h-24 w-24 text-2xl' };

const Avatar = ({ src, name = '', size = 'md', className }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx('rounded-full object-cover border border-primary-100', sizeMap[size], className)}
      />
    );
  }

  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full bg-primary-100 font-display font-semibold text-primary-600',
        sizeMap[size],
        className
      )}
    >
      {initials(name) || '?'}
    </div>
  );
};

export default Avatar;
