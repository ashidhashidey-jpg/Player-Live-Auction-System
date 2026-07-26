import { Link, Outlet } from 'react-router-dom';
import { Gavel } from 'lucide-react';
import { APP_NAME } from '../../config/constants';

const AuthLayout = () => (
  <div className="flex min-h-screen">
    {/* Left: form panel */}
    <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
      <Link to="/" className="mb-10 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white shadow-soft">
          <Gavel className="h-4.5 w-4.5" />
        </span>
        <span className="font-display text-lg font-bold text-ink">{APP_NAME}</span>
      </Link>
      <div className="mx-auto w-full max-w-sm">
        <Outlet />
      </div>
    </div>

    {/* Right: decorative bid-ticker panel */}
    <div className="relative hidden w-1/2 items-center justify-center overflow-hidden bg-primary-500 lg:flex">
      <div className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-primary-400/40 blur-3xl" />
      <div className="absolute -bottom-20 -right-10 h-80 w-80 rounded-full bg-pink-400/30 blur-3xl" />
      <div className="relative z-10 max-w-sm px-8 text-center text-white">
        <div className="bid-ticker mx-auto mb-6 bg-white/15 backdrop-blur">
          <span className="bid-ticker__dot" />
          <span className="bid-ticker__amount">₹ LIVE AUCTION</span>
        </div>
        <h2 className="font-display text-2xl font-bold">Every bid, every player, live.</h2>
        <p className="mt-3 text-sm text-white/80">
          Auction11 brings tournament organizers, teams, and players together in one real-time auction room.
        </p>
      </div>
    </div>
  </div>
);

export default AuthLayout;
