# SwiftParcel Courier Booking & Tracking System

## Interactive logistics workspace

Open `/workspace` for the role-switchable UI preview. It uses local realistic Indian-city demo data so booking, tracking, agent status updates, conflict feedback, and admin hub switches work immediately without an API connection. The preview does not replace the authenticated API routes used by the practical tasks.

### Component tree and design tokens

`App → DemoWorkspace → (Overview | BookingView | ParcelDirectory | OperationsView | HubDirectory) → (MetricCard | ParcelListItem | StatusBadge | StatusStepper | Toast)`. The route is modular under `src/pages/DemoWorkspace.jsx`. Tailwind v4 tokens are declared in `src/tailwind.css` with `ink #07090d`, `panel #0f131a`, `brand #3b82f6`, Inter/system sans, and JetBrains Mono for tracking and price data. UI icons use `lucide-react`.

## Project structure

- `frontend/` — React + Vite single-page app (Tasks 1 and 2)
- `backend/` — Express REST API + MongoDB/Mongoose (Tasks 3 and 4)

Install Node.js LTS once on your computer. Each folder is a separate npm project, so install dependencies in each folder separately.

## Local setup

1. Install MongoDB Community locally or create a MongoDB Atlas database.
2. In `backend/`, copy `.env.example` to `.env`, set `MONGO_URI`, and replace `JWT_SECRET` with a long random secret.
3. Run `npm install` in `backend/`, then `npm run seed` to create three sample hubs.
4. In a second terminal, run `npm run dev` in `backend/` (API at `http://localhost:5000`).
5. In `frontend/`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev` (Vite prints the frontend URL).
6. Register a customer with `POST /api/v1/auth/register`, then sign in from the frontend with that email/password.

Do not commit either real `.env` file. Commit `.env.example` only.

## Task 1 — React structure

React Router serves the public landing page (`/`), sign-in (`/login`), sign-up (`/signup`), Book Parcel, My Parcels, and the lazy-loaded Agent Panel. AuthContext holds the customer, JWT, and role. ProtectedRoute guards authenticated paths and the agent role. ParcelCard receives parcel fields and an `onCancel` callback as props. The booking estimate is derived during render from form state. Sign-up posts to the public customer registration endpoint; sign-in uses the JWT login endpoint.

## Task 2 — API use and lazy loading

My Parcels fetches `GET /api/v1/parcels/my` with `Authorization: Bearer <token>`, displays loading and error states, filters the fetched list locally, and updates the cancelled parcel from the PATCH response. Booking loads operational hubs and posts to `/api/v1/parcels`, showing the server tracking ID. A 401 response clears the session and redirects to `/`. AgentPanel is imported with `React.lazy` and rendered inside Suspense.

Run `npm run build` from `frontend/` to inspect Vite's production chunks. Measurements from this workspace's Vite build:

| Build | Main JavaScript | Separate AgentPanel chunk |
|---|---:|---:|
| Before lazy loading (eager import) | 269.21 kB (85.41 kB gzip) | — |
| After lazy loading | 270.53 kB (85.99 kB gzip) | 0.54 kB (0.32 kB gzip) |

The result proves code splitting: AgentPanel is emitted as its own asset and can be fetched only when its route is opened. Since AgentPanel is very small, splitting adds a small runtime cost to the initial bundle in this build; lazy loading is still required by the practical. Capture the requested build output and Slow 3G Network screenshots in the browser for the report.

## Task 3 — REST API

The API is organized under `/api/v1`. It provides registration/login, public hub listing, agent-only hub changes, customer parcel booking and listing, owner-only cancellation, and agent status progression. `requestLogger` runs globally and logs the final response code/time; authGuard verifies JWTs; `authorize` checks roles; validation and error middleware return structured JSON. Middleware order is logger, JSON parser, routes, 404 handler, then global error handler.

The API reaches Richardson Maturity Model **Level 2**: resources use distinct URLs and HTTP methods/status codes, but the responses do not expose hypermedia controls required for Level 3.

Use Postman/Thunder Client to capture Task 3 evidence: successful 201 booking, a 400/409 error, plus Task 4 validation/database error screenshots. Agent accounts must be created directly in MongoDB with `role: "agent"`; public registration always assigns customer.

## API quick reference

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

## Task 4 — MongoDB schemas and rules

Customer, Hub, and Parcel are Mongoose models with timestamps and schema validation. Customer passwords are excluded from queries by default; only bcrypt hashes are stored. Parcel has the compound `{ customerId: 1, createdAt: -1 }` index. Booking validates the request before database work, verifies the origin hub is operational, and calculates charge on the server. Parcel cancellation only allows `booked` to `cancelled`; agent delivery status can advance one step at a time. Parcel listing is scoped to the JWT customer, newest first, and populates the origin hub name/city. The global error handler maps validation failures to 400, duplicates to 409, and invalid identifiers to 400 without leaking raw database errors.

Seed sample hubs using `npm run seed` from `backend/`. Create an agent directly in MongoDB with `role: "agent"` for agent-only route checks. Registration ignores any requested role and always creates a customer.

## Task 5 — cache and background notification

`GET /api/v1/hubs` caches its sorted result in a shared-in-process `node-cache` key (`hubs:all`) for 60 seconds and reports `X-Cache: MISS` or `HIT`. Changing a hub deletes that key. The parcel-booked event is emitted after the database save; the listener simulates a 2-second notification and logs timestamped `[NOTIFY] start` and `[NOTIFY] done` messages. The request does not await the listener, and listener failures are caught so they cannot crash the server.

Public parcel lookup is available at `GET /api/v1/parcels/track/:trackingId`; it returns tracking-safe parcel fields and populated origin hub city/name without requiring sign-in. Agents load their work queue from `GET /api/v1/parcels/active`. Status updates may include `expectedUpdatedAt`; a stale timestamp returns `409 Conflict` so a second agent cannot silently overwrite a newer status.

| Request | Postman response time (ms) |
|---|---:|
| GET hubs — MISS (1) | Capture on your machine |
| GET hubs — HIT (1) | Capture on your machine |
| GET hubs — MISS (2) | Capture on your machine |
| GET hubs — HIT (2) | Capture on your machine |
| GET hubs — MISS (3) | Capture on your machine |
| GET hubs — HIT (3) | Capture on your machine |
| Average MISS / HIT | Calculate from the six measurements |

Record actual timings from your machine in Postman; response times vary by network and database region. A cache hit should be faster because it avoids the MongoDB query.

### Scaling analysis

With three backend instances, each process has its own `node-cache`, so cache contents can differ and invalidation on one instance does not reach the others. Replace it with Redis so all instances read and invalidate the same cache. Each process also has its own EventEmitter, so an event emitted on one instance is invisible to listeners on the other instances and can be lost when that process exits. Replace it with a durable shared queue such as RabbitMQ or a managed queue. This keeps API instances stateless and lets any worker process notifications.
