# Player Live Auction System — Backend (MERN Stack)

A production-ready Node.js / Express / MongoDB backend that powers a complete
digital player auction platform for sports tournaments (cricket, football,
kabaddi, esports, or any league that runs a live player auction).

It implements the full workflow: Administrator manages Auction Managers →
Auction Manager creates Tournaments, Teams, approves Player registrations,
and runs the Live Auction → Players register, join tournaments, and view
their auction results.

---

## 1. Features

- JWT authentication (access token + httpOnly refresh token cookie)
- Role-based authorization: `admin`, `manager`, `player`
- bcrypt password hashing
- Tournament, Team, Player, Registration, Auction, and Bid CRUD
- Full live-auction engine with transactional bid validation:
  - auction must be Live
  - player must not already be sold
  - bid must exceed the current highest bid (or meet base price)
  - team must have sufficient remaining budget
- Automatic player-to-team assignment, budget deduction, and queue advancement on sale
- Real-time updates via Socket.IO (`newBid`, `playerResolved`, `auctionStateUpdated`, `auctionStarted`, `auctionCompleted`)
- File uploads (player photos, certificates, team/tournament logos) via Multer
- Dashboard/statistics endpoints for Admin, Manager, and Player
- In-app notifications + email notifications (Nodemailer)
- Audit logging for sensitive actions (manager creation/deletion, etc.)
- Centralized error handling, request validation (express-validator), rate limiting, Helmet, CORS, Mongo sanitization, XSS protection, HPP protection
- Winston logging to file + console

## 2. Tech Stack

| Layer          | Technology                                    |
|----------------|------------------------------------------------|
| Runtime        | Node.js (>=18)                                 |
| Framework      | Express.js                                     |
| Database       | MongoDB + Mongoose                             |
| Auth           | JWT + bcryptjs                                 |
| Real-time      | Socket.IO                                      |
| File Uploads   | Multer                                         |
| Validation     | express-validator                              |
| Logging        | Winston + Morgan                               |
| Email          | Nodemailer                                     |
| Security       | Helmet, express-rate-limit, express-mongo-sanitize, xss-clean, hpp, CORS |

## 3. Project Structure

```
backend/
├── server.js                 # Entry point: HTTP server + Socket.IO + DB connection
├── app.js                    # Express app: middleware stack + route mounting
├── package.json
├── .env.example
├── config/
│   ├── db.js                 # Mongoose connection
│   ├── logger.js              # Winston logger
│   └── multer.js              # File upload configuration
├── models/
│   ├── User.js                # Admin / Manager / Player auth accounts
│   ├── Player.js               # Extended player profile
│   ├── Tournament.js
│   ├── Team.js
│   ├── Registration.js         # Player <-> Tournament join request/approval
│   ├── Auction.js
│   ├── Bid.js                  # Immutable bid audit trail
│   ├── Notification.js
│   └── AuditLog.js
├── controllers/
│   ├── authController.js
│   ├── adminController.js
│   ├── tournamentController.js
│   ├── teamController.js
│   ├── playerController.js
│   ├── registrationController.js
│   ├── auctionController.js
│   ├── bidController.js
│   ├── dashboardController.js
│   └── notificationController.js
├── routes/
│   ├── index.js                 # Mounts all /api/v1/* routers
│   └── ...one file per resource
├── middleware/
│   ├── auth.js                  # JWT `protect` middleware
│   ├── role.js                  # `authorize(...roles)` middleware
│   ├── errorHandler.js          # notFound / errorConverter / errorHandler
│   └── validate.js              # express-validator result handler
├── services/
│   ├── auctionService.js        # Core bid validation + sell-player transaction logic
│   └── notificationService.js
├── validations/                 # express-validator rule sets per resource
├── sockets/
│   └── socketHandler.js         # Socket.IO room/event handling
├── utils/
│   ├── ApiError.js / ApiResponse.js / asyncHandler.js
│   ├── generateToken.js
│   ├── sendEmail.js
│   └── seed.js                  # Bootstraps the first Administrator
├── uploads/                     # Uploaded photos/logos/certificates (static-served)
└── logs/                        # Winston log files
```

## 4. Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

### Installation

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MongoDB URI, JWT secrets, SMTP credentials, etc.
```

### Bootstrap the first Administrator

```bash
npm run seed
```

This creates an Administrator using `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD`
from your `.env`. Log in with these credentials to create Auction Manager accounts.

### Run the server

```bash
npm run dev     # development, with nodemon auto-reload
npm start       # production
```

The API will be available at `http://localhost:5000/api/v1`.

## 5. Authentication Flow

1. `POST /api/v1/auth/register` — public player self-registration
2. `POST /api/v1/auth/login` — returns `{ accessToken, user }`, sets an httpOnly `refreshToken` cookie
3. Attach `Authorization: Bearer <accessToken>` on every subsequent request
4. `POST /api/v1/auth/refresh` — exchanges the refresh-token cookie for a new access token when the old one expires
5. `POST /api/v1/auth/logout` — clears the refresh-token cookie

Administrators are **not** self-registrable; the first one is created via `npm run seed`,
and that Administrator creates all Auction Manager accounts via `POST /api/v1/auth/managers`.

## 6. Role Permissions Summary

| Action                              | Admin | Manager | Player |
|--------------------------------------|:-----:|:-------:|:------:|
| Create/manage Auction Managers        |  ✅   |   ❌    |   ❌   |
| View platform-wide statistics         |  ✅   |   ❌    |   ❌   |
| Create/update/delete Tournaments      |  ✅   |   ✅    |   ❌   |
| Create/update/delete Teams            |  ✅   |   ✅    |   ❌   |
| Approve/reject player registrations   |  ✅   |   ✅    |   ❌   |
| Create/start/end auctions, place bids |  ✅   |   ✅    |   ❌   |
| Register account, build profile       |  ❌   |   ❌    |   ✅   |
| Join tournaments                      |  ❌   |   ❌    |   ✅   |
| View own auction results              |  ❌   |   ❌    |   ✅   |

## 7. Core REST API Reference

All endpoints are prefixed with `/api/v1`. Protected endpoints require the
`Authorization: Bearer <token>` header.

### Auth
| Method | Endpoint                | Access        | Description |
|--------|--------------------------|---------------|--------------|
| POST   | `/auth/register`         | Public        | Register a player account |
| POST   | `/auth/login`             | Public        | Login (any role) |
| POST   | `/auth/refresh`           | Public        | Refresh access token |
| POST   | `/auth/logout`            | Private       | Logout |
| GET    | `/auth/me`                | Private       | Get current user |
| PUT    | `/auth/change-password`   | Private       | Change password |
| POST   | `/auth/managers`          | Admin         | Create an Auction Manager |

### Admin
| Method | Endpoint                     | Description |
|--------|-------------------------------|--------------|
| GET    | `/admin/managers`             | List all managers |
| GET    | `/admin/managers/:id`         | Get one manager |
| PUT    | `/admin/managers/:id`         | Update manager |
| DELETE | `/admin/managers/:id`         | Delete manager |
| GET    | `/admin/users?role=player`    | List users, filterable |
| GET    | `/admin/audit-logs`           | View audit trail |

### Tournaments
| Method | Endpoint                        | Access  | Description |
|--------|-----------------------------------|---------|--------------|
| GET    | `/tournaments`                    | Public  | List tournaments |
| GET    | `/tournaments/:id`                 | Public  | Get tournament |
| POST   | `/tournaments`                     | Manager | Create tournament (multipart, field `logo`) |
| PUT    | `/tournaments/:id`                 | Manager | Update tournament |
| DELETE | `/tournaments/:id`                 | Manager | Soft-delete tournament |
| GET    | `/tournaments/:id/summary`         | Manager | Team/registration counts |

### Teams
| Method | Endpoint                | Access  | Description |
|--------|---------------------------|---------|--------------|
| GET    | `/teams?tournament=<id>`   | Public  | List teams |
| GET    | `/teams/:id`                | Public  | Get team |
| POST   | `/teams`                    | Manager | Create team |
| PUT    | `/teams/:id`                 | Manager | Update team |
| DELETE | `/teams/:id`                 | Manager | Delete team (only if empty) |
| GET    | `/teams/:teamId/bids`        | Manager | Team's bid history |

### Players
| Method | Endpoint                | Access  | Description |
|--------|---------------------------|---------|--------------|
| GET    | `/players/me`               | Player  | Get own profile |
| PUT    | `/players/me`                | Player  | Create/update own profile (multipart: `photo`, `certificates[]`) |
| GET    | `/players/me/results`        | Player  | Own auction history |
| GET    | `/players?role=&minPrice=&maxPrice=` | Manager | Browse players |
| GET    | `/players/:id`               | Public  | Get a player's public profile |

### Registrations
| Method | Endpoint                        | Access  | Description |
|--------|-----------------------------------|---------|--------------|
| POST   | `/registrations`                   | Player  | Join a tournament |
| GET    | `/registrations/me`                | Player  | Own registrations |
| GET    | `/registrations?tournament=&status=` | Manager | Review queue |
| PUT    | `/registrations/:id/approve`        | Manager | Approve |
| PUT    | `/registrations/:id/reject`         | Manager | Reject (body: `reason`) |

### Auctions & Bids
| Method | Endpoint                       | Access  | Description |
|--------|----------------------------------|---------|--------------|
| POST   | `/auctions`                       | Manager | Create auction (status=Pending), loads approved players into queue |
| PUT    | `/auctions/:id/start`              | Manager | Start auction, loads first player |
| PUT    | `/auctions/:id/pause`              | Manager | Pause a live auction |
| PUT    | `/auctions/:id/resume`             | Manager | Resume a paused auction |
| POST   | `/auctions/:id/bids`               | Manager | Place a bid (body: `team`, `amount`) |
| GET    | `/auctions/:id/bids`               | Public  | Bid history |
| PUT    | `/auctions/:id/sell`               | Manager | Finalize sale / mark unsold, advance to next player |
| PUT    | `/auctions/:id/end`                | Manager | End auction early |
| GET    | `/auctions/:id`                    | Public  | Current auction state |
| GET    | `/auctions/:id/results`            | Public  | Sold/unsold player list |
| GET    | `/auctions?tournament=&status=`    | Public  | List auctions |

### Dashboards
| Method | Endpoint             | Access  |
|--------|------------------------|---------|
| GET    | `/dashboard/admin`     | Admin   |
| GET    | `/dashboard/manager`   | Manager |
| GET    | `/dashboard/player`    | Player  |

### Notifications
| Method | Endpoint                     | Access  |
|--------|--------------------------------|---------|
| GET    | `/notifications?unreadOnly=`    | Private |
| PUT    | `/notifications/:id/read`       | Private |
| PUT    | `/notifications/read-all`       | Private |

## 8. Live Auction — Bid Validation Logic

Implemented in `services/auctionService.js`, wrapped in a MongoDB transaction
so concurrent bid attempts can never corrupt the auction state:

1. **Auction status check** — bids are only accepted while `status === 'Live'`.
2. **Player-not-sold check** — the current player's registration must not already have `auctionStatus === 'Sold'`.
3. **Bid-amount check** — the new bid must be `>=` the player's base price (first bid) or strictly greater than the current highest bid.
4. **Budget check** — the bidding team's `remainingBudget` must be `>= amount`.

On `PUT /auctions/:id/sell`:
- If there is a highest bidder, the player is assigned to that team, the team's `remainingBudget` is decremented, the registration is marked `Sold` with `soldTeam`/`soldPrice`, and the sale is recorded on the Auction document.
- If no bids were placed, the player is marked `Unsold`.
- Either way, the next player is automatically dequeued and loaded as `currentPlayer` — or, if the queue is empty, the auction status becomes `Completed`.

## 9. Real-Time Events (Socket.IO)

Clients connect to the Socket.IO server and emit `joinAuction` with an auction id
to join room `auction:<id>`. The server then broadcasts:

- `auctionStarted` — auction moved to Live, first player loaded
- `newBid` — a bid was placed
- `playerResolved` — a player was sold or marked unsold
- `auctionStateUpdated` — the full auction document after a resolution
- `auctionCompleted` — auction ended (either naturally or manually)

## 10. Security Notes

- Passwords are hashed with bcrypt (12 salt rounds) and never returned in API responses.
- Access tokens are short-lived; refresh tokens are stored as httpOnly, sameSite=strict cookies.
- All mutating auction/bid endpoints run inside Mongoose transactions to prevent race conditions.
- Input is sanitized against NoSQL injection (`express-mongo-sanitize`) and XSS (`xss-clean`).
- Rate limiting is applied globally and more strictly on `/auth/login` and `/auth/register`.

## 11. Extending the Project

This backend is intentionally modular so it can be extended with:
- Payment gateway integration for entry fees
- AI-based player valuation suggestions
- PDF/Excel export of auction reports (a good fit for `services/reportService.js`)
- A `refreshTokens` collection for token revocation/blacklisting
- Multi-tenant support for running several leagues under one deployment

---

Built to plug directly into a React.js frontend (Axios + Context API/Redux +
Socket.IO client) as described in the original project workflow.
