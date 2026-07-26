import { Gavel } from 'lucide-react';
import { APP_NAME } from '../../config/constants';

const Footer = () => (
  <footer className="border-t border-primary-100/70 bg-surface">
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white">
              <Gavel className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold text-ink">{APP_NAME}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-ink-soft">
            The live player-auction platform for tournament organizers, teams, and athletes — from registration to
            the final gavel.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Platform</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><a href="#features" className="hover:text-primary-600">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-primary-600">How it works</a></li>
            <li><a href="#faq" className="hover:text-primary-600">FAQ</a></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Account</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><a href="/login" className="hover:text-primary-600">Log in</a></li>
            <li><a href="/register" className="hover:text-primary-600">Register as a player</a></li>
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-primary-100 pt-6 text-xs text-ink-faint md:flex-row">
        <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
        <p>Built with React &amp; Tailwind CSS.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
