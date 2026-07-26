# Auction11 — Frontend (React + Tailwind CSS)

A production-ready frontend for the Player Live Auction System, built to integrate directly with the
Auction11 Node.js/Express/MongoDB backend documented in `backend/README.md`.

---

## 1. Design Language

- **Palette:** light pastel — lavender-white background, violet primary, pink "live" accent, mint "sold/success" accent, amber "pending" accent.
- **Type:** Sora (headings), Inter (body), JetBrains Mono (bid amounts — reads like a scoreboard).
- **Signature element:** the **Bid Ticker** — a pulsing-dot pill with a monospace price — used on the landing hero and the Live Auction Room, tying every screen back to "this is an auction."
- **Cards:** each dashboard role gets a thin colored top-accent bar (violet = admin, pink = manager, mint = player) instead of generic flat cards.

## 2. Tech Stack

| Concern | Library |
|---|---|
| Build tool | Vite |
| UI | React 18 (JSX) |
| Styling | Tailwind CSS (custom pastel theme in `tailwind.config.js`) |
| Routing | React Router v6 |
| HTTP | Axios (with auth + refresh-token interceptors) |
| Real-time | socket.io-client |
| Charts | Recharts |
| Icons | lucide-react |
| Toasts | react-hot-toast |

## 3. Getting Started

```bash
cd Auction11
npm install
cp .env.example .env
# edit .env: point VITE_API_BASE_URL and VITE_SOCKET_URL at your running backend
npm run dev
```

The app runs at `http://localhost:5173` and expects the backend at `http://localhost:5000` by default
(see backend's own README for how to start it and seed the first Administrator).

## 4. Folder Structure

```
src/
├── main.jsx / App.jsx        # Entry point + all routes/providers
├── index.css                  # Tailwind directives + design-system utility classes
├── config/
│   └── constants.js            # API URLs, role/status enums kept in sync with the backend
├── services/                   # One file per backend resource — every API call lives here
│   ├── api.js                   # Axios instance: auth header injection + auto token refresh
│   ├── authService.js / adminService.js / tournamentService.js / teamService.js
│   ├── playerService.js / registrationService.js / auctionService.js
│   ├── dashboardService.js / notificationService.js / socketService.js
├── context/                    # App-wide state
│   ├── AuthContext.jsx          # Login state, tokens, current user
│   ├── ThemeContext.jsx         # Light/dark mode
│   ├── SocketContext.jsx        # Shared Socket.IO connection
│   └── NotificationContext.jsx  # Polls unread notification count
├── hooks/
│   ├── useAuth.js / useDebounce.js / usePagination.js
│   └── useAuction.js            # Fetch + live-sync a single auction (REST + Socket.IO)
├── utils/                      # formatters, validators, role helpers, toast wrapper
├── components/
│   ├── common/                  # Button, Input, Select, Modal, Drawer, Table, Pagination, etc.
│   ├── layout/                  # Navbar, Sidebar, Topbar, DashboardLayout, AuthLayout
│   ├── auction/                  # PlayerCard, BidTicker, BidPanel, TeamBudgetCard, SoldAnimation…
│   ├── charts/                   # PlayerRoleChart, BudgetChart, RevenueChart
│   ├── ProtectedRoute.jsx / RoleRoute.jsx
└── pages/
    ├── public/    → Landing, 404, Unauthorized
    ├── auth/      → Login, Register, ForgotPassword, ResetPassword
    ├── shared/    → Profile, Settings, Notifications (any authenticated role)
    ├── admin/     → AdminDashboard, ManagersList, UsersList, AuditLogs
    ├── manager/   → ManagerDashboard, Tournaments, TournamentDetails, Teams,
    │                PlayerApprovals, Auctions, CreateAuction, LiveAuction, AuctionResults
    ├── player/    → PlayerDashboard, PlayerProfileForm, TournamentList, MyRegistrations, MyResults
    └── players/   → PlayersBrowse, PlayerDetails (shared read views)
```

## 5. How Authentication Works

`AuthContext` mirrors the backend's flow exactly:
1. On load, it silently calls `POST /auth/refresh` (the httpOnly cookie set by the backend) to restore a session without asking the user to log in again.
2. `login()` / `register()` store the returned `accessToken` in memory (via `services/api.js`) and the user object in context — never in localStorage, which keeps it safer from XSS.
3. `services/api.js`'s Axios response interceptor automatically retries a request once with a refreshed token if it gets a 401, and only logs the user out if the refresh itself fails.
4. `ProtectedRoute` guards any authenticated page; `RoleRoute` further restricts by role (`admin` / `manager` / `player`), matching the backend's `authorize()` middleware exactly.

## 6. How the Live Auction Room Works

`hooks/useAuction.js` is the core of the real-time experience:
1. Fetches the current auction state via `GET /auctions/:id` on mount.
2. Joins the Socket.IO room `auction:<id>` (matching `sockets/socketHandler.js` on the backend).
3. Listens for `newBid`, `playerResolved`, `auctionStateUpdated`, `auctionStarted`, `auctionCompleted` and updates local state instantly — no polling.
4. `pages/manager/LiveAuction.jsx` composes this hook with `PlayerCard`, `TeamBudgetCard`, `BidPanel`, `BidHistoryList`, `AuctionTimer`, and `SoldAnimation` to assemble the full room, and calls `POST /auctions/:id/bids` / `PUT /auctions/:id/sell` for manager actions.

## 7. API Integration Map

Every service file maps 1:1 to the backend's route files:

| Frontend service | Backend routes |
|---|---|
| `authService.js` | `/api/v1/auth/*` |
| `adminService.js` | `/api/v1/admin/*` |
| `tournamentService.js` | `/api/v1/tournaments/*` |
| `teamService.js` | `/api/v1/teams/*` |
| `playerService.js` | `/api/v1/players/*` |
| `registrationService.js` | `/api/v1/registrations/*` |
| `auctionService.js` | `/api/v1/auctions/*` (includes nested bid routes) |
| `dashboardService.js` | `/api/v1/dashboard/*` |
| `notificationService.js` | `/api/v1/notifications/*` |
| `socketService.js` | Socket.IO server on the backend's HTTP port |

## 8. Role → Page Map

| Role | Landing dashboard | Key pages |
|---|---|---|
| Administrator | `/admin/dashboard` | Managers, Users, Audit Logs |
| Auction Manager | `/manager/dashboard` | Tournaments, Teams, Approvals, Auctions, Live Auction, Results |
| Player | `/player/dashboard` | Profile, Tournaments, My Registrations, My Results |

## 9. Features Built Against Endpoints That Don't Exist Yet

Two pages are fully built and wired, but need one small backend addition to become functional (the
frontend already calls the correct-shaped endpoint and fails gracefully otherwise):

- **`pages/auth/ForgotPassword.jsx`** calls `POST /auth/forgot-password` — add this route + a
  `passwordResetToken`/`passwordResetExpires` flow (the `User` model already has these fields reserved).
- **`pages/auth/ResetPassword.jsx`** calls `PUT /auth/reset-password/:token` — pairs with the above.

Everything else in this frontend maps to an endpoint that already exists in the backend you built earlier.

**Not implemented (no backend support exists, and were intentionally left out rather than faked):**
OTP verification, wallet/transaction history — the backend has no wallet or OTP model. Adding these
would require new backend models and endpoints first; the frontend's service-file pattern makes them
easy to slot in later (`services/walletService.js`, etc.) once that backend work is done.

## 10. Accessibility & Performance Notes

- Every interactive element has a visible focus ring (`index.css` → `:focus-visible`).
- Images use `alt` text; icon-only buttons have `aria-label`.
- Lists that can be empty always render an `EmptyState` rather than a blank area.
- Skeletons (`components/common/Skeleton.jsx`) are used instead of spinners for content that has a
  predictable shape (tables, cards), improving perceived performance.
- Debounced search (`hooks/useDebounce.js`) avoids re-filtering on every keystroke.

## 11. Building for Production

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally to sanity-check
```

Deploy `dist/` to any static host (Vercel, Netlify, S3+CloudFront, Nginx). Set the same environment
variables (`VITE_API_BASE_URL`, `VITE_SOCKET_URL`) at build time, since Vite inlines `import.meta.env`
values into the bundle.
