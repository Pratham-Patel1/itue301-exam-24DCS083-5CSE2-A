# SwiftParcel Courier Booking & Tracking System

Task 1 frontend scaffold for the ITUE301 practical. The app uses React, Vite, and React Router.

## Run the frontend

1. Install Node.js (LTS) and npm.
2. From this folder, run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.

## Task 1 walkthrough

- `src/main.jsx` starts React and wraps the app with `BrowserRouter` and `AuthProvider`.
- `src/App.jsx` defines the four requested routes. `AgentPanel` uses `React.lazy` and `Suspense`, so Vite can put it in a separate chunk.
- `src/state/AuthContext.jsx` provides global `customer`, `token`, and `role` state with `login()` and `logout()`. The current sign-in is a local demo; Task 2 will replace it with backend JWT authentication.
- `src/components/ProtectedRoute.jsx` redirects visitors without a token to `/`; the agent route also checks for the `agent` role.
- `src/components/NavBar.jsx` uses React Router `Link`/`NavLink`, which navigate without a full page reload.
- `src/components/ParcelCard.jsx` receives parcel data through props, maps statuses to coloured badges, marks express shipments, and calls `onCancel(trackingId)` only for booked parcels.
- `src/pages/BookParcelPage.jsx` uses controlled inputs (`useState`). Its estimated charge is derived during render: `Math.round((50 + 20 × weightKg) × (express ? 1.5 : 1))`; it is not stored as separate state.
- `src/pages/MyParcelsPage.jsx` demonstrates the reusable card with sample data. The API connection and real cancellation will be added in later tasks.

## Demo roles

On the login page, choose Customer to try booking and parcel pages, or Delivery Agent to open the lazy-loaded agent panel. This is only a Task 1 frontend demonstration, not production authentication.
