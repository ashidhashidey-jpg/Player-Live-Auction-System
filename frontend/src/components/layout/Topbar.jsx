import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, User, Settings, ChevronDown } from 'lucide-react';
import Avatar from '../common/Avatar';
import NotificationBell from './NotificationBell';
import useAuth from '../../hooks/useAuth';
import { roleLabel } from '../../utils/roleUtils';
import { notifySuccess } from '../../utils/toast';

const Topbar = ({ onMenuClick, title }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    notifySuccess('Logged out successfully.');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-primary-100/70 bg-bg/90 px-4 py-3.5 backdrop-blur-md lg:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-ink lg:hidden" aria-label="Open menu">
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="font-display text-lg font-semibold text-ink">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell />

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-primary-50"
          >
            <Avatar name={user?.name} size="sm" />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-tight text-ink">{user?.name}</p>
              <p className="text-xs leading-tight text-ink-faint">{roleLabel(user?.role)}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-ink-faint sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-primary-100 bg-surface p-1.5 shadow-soft">
                <button
                  onClick={() => {
                    navigate('/profile');
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-primary-50"
                >
                  <User className="h-4 w-4" /> Profile
                </button>
                <button
                  onClick={() => {
                    navigate('/settings');
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-primary-50"
                >
                  <Settings className="h-4 w-4" /> Settings
                </button>
                <hr className="my-1 border-primary-100" />
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-pink-600 hover:bg-pink-50"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
