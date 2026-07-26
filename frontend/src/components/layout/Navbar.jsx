import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Gavel } from 'lucide-react';
import Button from '../common/Button';
import { APP_NAME } from '../../config/constants';
import useAuth from '../../hooks/useAuth';
import { dashboardPathForRole } from '../../utils/roleUtils';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-primary-100/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow-soft">
            <Gavel className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-lg font-bold text-ink">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-medium text-ink-soft hover:text-primary-600">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link to={dashboardPathForRole(user?.role)}>
              <Button variant="primary">Go to dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary">Get started</Button>
              </Link>
            </>
          )}
        </div>

        <button className="lg:hidden text-ink" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-primary-100 bg-surface px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="text-sm font-medium text-ink-soft" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <hr className="border-primary-100" />
            {isAuthenticated ? (
              <Link to={dashboardPathForRole(user?.role)} onClick={() => setOpen(false)}>
                <Button variant="primary" className="w-full">
                  Go to dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
