# SwiftParcel Courier Booking & Tracking System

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

React Router serves Login, Book Parcel, My Parcels, and the lazy-loaded Agent Panel. AuthContext holds the customer, JWT, and role. ProtectedRoute guards authenticated paths and the agent role. ParcelCard receives parcel fields and an `onCancel` callback as props. The booking estimate is derived during render from form state.

## Task 2 — API use and lazy loading

My Parcels fetches `GET /api/v1/parcels/my` with `Authorization: Bearer <token>`, displays loading and error states, filters the fetched list locally, and updates the cancelled parcel from the PATCH response. Booking loads operational hubs and posts to `/api/v1/parcels`, showing the server tracking ID. A 401 response clears the session and redirects to `/`. AgentPanel is imported with `React.lazy` and rendered inside Suspense.

Run `npm run build` from `frontend/` to inspect Vite's production chunks. Record the main JavaScript sizes before and after lazy loading in the Task 2 table and capture the requested build and Slow 3G Network screenshots during the exam. The AgentPanel chunk should load only when `/agent` is opened.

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
