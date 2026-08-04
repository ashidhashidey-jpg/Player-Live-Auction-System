import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';

import PublicLayout from './components/layout/PublicLayout';
import AuthLayout from './components/layout/AuthLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

import LandingPage from './pages/public/LandingPage';
import NotFound from './pages/public/NotFound';
import Unauthorized from './pages/public/Unauthorized';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Profile from './pages/shared/Profile';
import Settings from './pages/shared/Settings';
import NotificationsPage from './pages/shared/Notifications';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManagersList from './pages/admin/ManagersList';
import UsersList from './pages/admin/UsersList';
import AuditLogs from './pages/admin/AuditLogs';

import ManagerDashboard from './pages/manager/ManagerDashboard';
import Tournaments from './pages/manager/Tournaments';
import TournamentDetails from './pages/manager/TournamentDetails';
import Teams from './pages/manager/Teams';
import PlayerApprovals from './pages/manager/PlayerApprovals';
import Auctions from './pages/manager/Auctions';
import CreateAuction from './pages/manager/CreateAuction';
import LiveAuction from './pages/manager/LiveAuction';
import AuctionResults from './pages/manager/AuctionResults';

import PlayerDashboard from './pages/player/PlayerDashboard';
import TournamentList from './pages/player/TournamentList';
import MyRegistrations from './pages/player/MyRegistrations';
import MyResults from './pages/player/MyResults';

import PlayersBrowse from './pages/players/PlayersBrowse';
import PlayerDetails from './pages/players/PlayerDetails';

import { ROLES } from './config/constants';

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <NotificationProvider>
              <Toaster position="top-right" />
              <Routes>
                {/* Public marketing site */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                </Route>

                {/* Auth pages */}
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/verify-email" element={<VerifyEmail />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                </Route>

                {/* Authenticated app shell */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    {/* Shared pages available to any authenticated role */}
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/players/:id" element={<PlayerDetails />} />
                    <Route path="/unauthorized" element={<Unauthorized />} />

                    {/* Admin-only */}
                    <Route element={<RoleRoute allow={[ROLES.ADMIN]} />}>
                      <Route path="/admin/dashboard" element={<AdminDashboard />} />
                      <Route path="/admin/managers" element={<ManagersList />} />
                      <Route path="/admin/users" element={<UsersList />} />
                      <Route path="/admin/audit-logs" element={<AuditLogs />} />
                    </Route>

                    {/* Manager (and Admin oversight) */}
                    <Route element={<RoleRoute allow={[ROLES.MANAGER, ROLES.ADMIN]} />}>
                      <Route path="/manager/dashboard" element={<ManagerDashboard />} />
                      <Route path="/manager/tournaments" element={<Tournaments />} />
                      <Route path="/manager/tournaments/:id" element={<TournamentDetails />} />
                      <Route path="/manager/teams" element={<Teams />} />
                      <Route path="/manager/approvals" element={<PlayerApprovals />} />
                      <Route path="/manager/players" element={<PlayersBrowse />} />
                      <Route path="/manager/auctions" element={<Auctions />} />
                      <Route path="/manager/auctions/create" element={<CreateAuction />} />
                      <Route path="/manager/auctions/:id/live" element={<LiveAuction />} />
                      <Route path="/manager/auctions/:id/results" element={<AuctionResults />} />
                    </Route>

                    {/* Player-only */}
                    <Route element={<RoleRoute allow={[ROLES.PLAYER]} />}>
                      <Route path="/player/dashboard" element={<PlayerDashboard />} />
                      <Route path="/player/tournaments" element={<TournamentList />} />
                      <Route path="/player/registrations" element={<MyRegistrations />} />
                      <Route path="/player/results" element={<MyResults />} />
                    </Route>
                  </Route>
                </Route>

                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </NotificationProvider>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
