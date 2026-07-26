import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Users,
  Trophy,
  Shield,
  Gavel,
  FileText,
  Bell,
  Settings,
  ClipboardList,
  UserCircle,
  ListChecks,
} from 'lucide-react';
import { ROLES } from '../../config/constants';

const linksByRole = {
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/managers', label: 'Auction Managers', icon: Shield },
    { to: '/admin/users', label: 'All Users', icon: Users },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: UserCircle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.MANAGER]: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/manager/tournaments', label: 'Tournaments', icon: Trophy },
    { to: '/manager/teams', label: 'Teams', icon: Users },
    { to: '/manager/approvals', label: 'Player Approvals', icon: ListChecks },
    { to: '/manager/players', label: 'Browse Players', icon: Users },
    { to: '/manager/auctions', label: 'Auctions', icon: Gavel },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: UserCircle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.PLAYER]: [
    { to: '/player/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/player/tournaments', label: 'Tournaments', icon: Trophy },
    { to: '/player/registrations', label: 'My Registrations', icon: FileText },
    { to: '/player/results', label: 'Auction Results', icon: Gavel },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: UserCircle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
};

const Sidebar = ({ role, mobileOpen, onCloseMobile }) => {
  const links = linksByRole[role] || [];

  const content = (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          onClick={onCloseMobile}
          className={({ isActive }) => clsx('sidebar-link', isActive && 'active')}
        >
          <link.icon className="h-4.5 w-4.5" />
          {link.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-primary-100/70 bg-surface lg:flex lg:flex-col">
        {content}
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={onCloseMobile} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-surface shadow-soft flex flex-col animate-fadeUp">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
