import { Link } from 'react-router-dom';
import {
  Gavel, Users, Trophy, ShieldCheck, Zap, BarChart3, ChevronRight,
  UserPlus, ClipboardCheck, Radio, PartyPopper,
} from 'lucide-react';
import Button from '../../components/common/Button';
import BidTicker from '../../components/auction/BidTicker';
import { APP_NAME } from '../../config/constants';

const features = [
  { icon: Trophy, title: 'Tournament management', desc: 'Create tournaments, open registration, and track every team\'s roster in one place.' },
  { icon: Users, title: 'Team & budget control', desc: 'Set a budget per team and watch remaining funds update automatically as players sell.' },
  { icon: Radio, title: 'Real-time bidding', desc: 'Every bid, sale, and status change streams instantly to everyone watching — no refresh needed.' },
  { icon: ShieldCheck, title: 'Role-based access', desc: 'Administrators, auction managers, and players each see exactly what they need, nothing more.' },
  { icon: BarChart3, title: 'Live analytics', desc: 'Track revenue, role distribution, and budget utilization as the auction unfolds.' },
  { icon: Zap, title: 'Instant notifications', desc: 'Players are notified the moment they\'re approved, sold, or a tournament starts.' },
];

const steps = [
  { icon: UserPlus, title: 'Register & build a profile', desc: 'Players sign up and complete their profile with role, base price, and stats.' },
  { icon: ClipboardCheck, title: 'Join a tournament', desc: 'Players apply to tournaments; managers review and approve eligible players.' },
  { icon: Radio, title: 'Bid live', desc: 'The manager starts the auction — teams bid in real time until the gavel falls.' },
  { icon: PartyPopper, title: 'See the result', desc: 'Sold players instantly see their team and price on their personal dashboard.' },
];

const faqs = [
  { q: 'Who can create a tournament?', a: 'Auction Managers create and run tournaments. Administrators create Auction Manager accounts and oversee the whole platform.' },
  { q: 'How does live bidding work?', a: 'The manager starts an auction, selects a team, and places bids on its behalf. Every bid is validated against the team\'s remaining budget and broadcast instantly via WebSockets.' },
  { q: 'What happens when a player is sold?', a: 'The player is assigned to the winning team, the team\'s budget is deducted automatically, and the player is notified immediately.' },
  { q: 'Can I use this for any sport?', a: 'Yes — role, batting/bowling style fields are cricket-flavored by default but the platform works for any sport with a base-price auction format.' },
];

const LandingPage = () => (
  <div>
    {/* Hero */}
    <section className="relative overflow-hidden">
      <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary-100 blur-3xl" />
      <div className="absolute -right-16 top-32 h-72 w-72 rounded-full bg-pink-100 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-20 lg:px-8 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-5">
              <BidTicker amount={4250000} label="LATEST SALE" />
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
              Run your player auction like it's on live TV.
            </h1>
            <p className="mt-5 max-w-lg text-base text-ink-soft">
              {APP_NAME} handles tournaments, teams, registrations, and a real-time bidding room — so you can
              focus on running a great auction, not spreadsheets.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="primary" icon={ChevronRight}>
                  Register as a player
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline">I have an account</Button>
              </Link>
            </div>
          </div>

          
        </div>
      </div>
    </section>

    {/* Features */}
    <section id="features" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-bold text-ink">Everything an auction day needs</h2>
        <p className="mt-3 text-ink-soft">From the first registration to the final sold player, one platform handles it all.</p>
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display font-semibold text-ink">{f.title}</h3>
            <p className="mt-1.5 text-sm text-ink-soft">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* How it works */}
    <section id="how-it-works" className="bg-surface py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-ink">How it works</h2>
          <p className="mt-3 text-ink-soft">Four steps from sign-up to sold.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500 text-white shadow-soft">
                <s.icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-primary-400">Step {i + 1}</p>
              <h3 className="mt-1 font-display font-semibold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* FAQ */}
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 lg:px-8">
      <h2 className="text-center font-display text-3xl font-bold text-ink">Frequently asked questions</h2>
      <div className="mt-10 space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="card group">
            <summary className="flex cursor-pointer list-none items-center justify-between font-display font-semibold text-ink">
              {f.q}
              <ChevronRight className="h-4 w-4 text-ink-faint transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-3 text-sm text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="mx-auto max-w-5xl px-5 pb-20 lg:px-8">
      <div className="card-accent card-accent--admin card flex flex-col items-center gap-4 text-center py-12">
        <Gavel className="h-8 w-8 text-primary-500" />
        <h2 className="font-display text-2xl font-bold text-ink">Ready to run your first auction?</h2>
        <p className="max-w-md text-sm text-ink-soft">Create your player profile and join a tournament in minutes.</p>
        <Link to="/register">
          <Button variant="primary">Get started for free</Button>
        </Link>
      </div>
    </section>
  </div>
);

export default LandingPage;
