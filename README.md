# SwiftParcel — Courier Booking & Tracking System

**ITUE301 · Advanced Web Development Frameworks · Set A**  
Student ID: **24CS015** · CHARUSAT

SwiftParcel is a full-stack courier application for customers to register, book and track parcels, and for agents to manage parcel progress and hub availability. Parcel and user data are stored in MongoDB. The frontend uses the live API; summary counts are calculated from the signed-in customer's actual parcel records.

## Features

- Customer registration and login with bcrypt password hashing and one-hour JWTs.
- Customer and agent route protection in the React application and API.
- Hub selection, server-side parcel pricing, tracking IDs and booking confirmation.
- Parcel list with client-side status filtering and cancellation of booked parcels.
- Agent tools for advancing parcel status and pausing or activating hubs.
- A 60-second in-memory cache for the hub list.
- An asynchronous EventEmitter notification simulation after a parcel is booked.
- Lazy-loaded agent panel, responsive layouts and form/loading/error/empty states.

## Technology

React 18, Vite, JavaScript, CSS, React Router, Axios, Context API, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, node-cache, EventEmitter, dotenv and CORS.

## Folder structure

```text
frontend/
  src/components/   Shared navigation, parcel card, protected route and shell
  src/context/      Authentication state
  src/pages/        Login, registration, dashboard, booking, parcels and agent panel
  src/services/     Axios API client
  src/App.jsx       Routes and lazy-loaded AgentPanel
backend/
  config/           MongoDB connection
  controllers/      Authentication, hub and parcel handlers
  events/           Shared parcel event emitter
  listeners/        Asynchronous notification simulation
  middleware/       Request log, JWT guard, roles, validation and errors
  models/           Customer, Hub and Parcel schemas
  routes/           REST route definitions
  utils/            Hub cache and database seed script
```

## Prerequisites

- Node.js 18 or later and npm.
- A MongoDB server or MongoDB Atlas database and its connection string.
- Optional: Postman for the cache and API practical evidence.

## Install and configure

From the project directory, install the two applications:

```powershell
cd backend
npm install
Copy-Item .env.example .env
cd ..\frontend
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` and a long, private `JWT_SECRET` in `backend/.env`. Set `CLIENT_URL` to the frontend origin (default `http://localhost:5173`). Set `VITE_API_URL` in `frontend/.env` to the backend origin (default `http://localhost:5000`). The frontend must never contain the JWT signing secret. `.env` files are ignored by Git; do not commit them.

If the installed MongoDB Windows service is stopped and you cannot start it from Services, run the installed server directly from the project root in a separate terminal:

```powershell
New-Item -ItemType Directory -Force -Path .\backend\data
& 'C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe' --dbpath .\backend\data --bind_ip 127.0.0.1 --port 27017
```

This stores local development data in the ignored `backend/data/` folder. Keep that terminal running while using the app. The exact executable path may differ if MongoDB was installed elsewhere.

### Run the application

In one terminal:

```powershell
cd backend
npm run dev
```

The API connects to MongoDB before listening. In a second terminal:

```powershell
cd frontend
npm run dev
```

Open the Vite URL printed in the frontend terminal. The backend health endpoint is `GET http://localhost:5000/api/v1/health`.

### Seed hubs and local accounts

Run once the backend environment points at the intended development database:

```powershell
cd backend
npm run seed
```

The idempotent seed script adds four sample hubs (including one paused hub) and creates local-only demonstration accounts if absent:

- Agent: `agent@swiftparcel.in` / `Agent@123`
- Customer: `customer@swiftparcel.in` / `Customer@123`

These are development credentials. Use a private development database and do not reuse these passwords in a deployed environment. The seed script upserts named hubs and does not clear existing hubs or parcels.

## API

All application endpoints are under `/api/v1`. Successful and failed API responses use JSON. Authenticated requests send `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a customer account; client roles are ignored |
| POST | `/auth/login` | Public | Verify credentials and return a one-hour JWT |
| GET | `/hubs` | Public | List hubs; `X-Cache` is `MISS` or `HIT` |
| PATCH | `/hubs/:id` | Agent/admin | Update hub fields; invalidates the hub cache |
| POST | `/parcels` | Customer | Book a parcel and calculate the charge on the server |
| GET | `/parcels/my` | Customer | List the authenticated customer's parcels, newest first |
| PATCH | `/parcels/:id/cancel` | Owner or agent/admin | Cancel only a parcel still in `booked` status |
| PATCH | `/parcels/:id/status` | Agent/admin | Advance exactly one step in the delivery sequence |

Agent parcel queue: `GET /api/v1/parcels` (agent/admin). Health check: `GET /api/v1/health`.

Parcel charges are rounded to a whole rupee: `(50 + 20 × weightKg) × multiplier`, where standard is `1` and express is `1.5`. Weight must be from 0.1 to 30 kg. The allowed status sequence is `booked → in-transit → out-for-delivery → delivered`; cancelled and delivered parcels cannot advance.

Typical API errors use 400 for invalid input, 401 for missing or invalid authentication, 403 for role/ownership restrictions, 404 for a missing route or record, 409 for duplicate records, and 500 for an unexpected server error. Production errors do not include stack traces.

## Richardson Maturity Model

SwiftParcel is primarily **Level 2**: resources have distinct URLs and operations use HTTP methods and status codes (`GET`, `POST`, `PATCH`, `201`, `400`, and so on). JSON representations communicate the resource data. It does not implement Level 3 HATEOAS links; clients know the API routes in advance.

## Lazy loading and bundle evidence

`AgentPanel` is imported with `React.lazy()` and rendered under `Suspense`; the build emits it as a separate JavaScript chunk. Build locally with:

```powershell
cd frontend
npm run build
```

**Measured production bundle (gzip sizes from Vite/Rollup build output):**

| Build | Main entry | AgentPanel chunk | Measurement |
|---|---:|---:|---|
| Before lazy loading (static import baseline) | 270.95 kB (87.24 kB gzip) | Included in main entry | Measured with the same Vite production build, temporarily importing AgentPanel statically |
| After lazy loading | 264.97 kB (86.53 kB gzip) | 7.34 kB (2.37 kB gzip) | Vite 6.4.6 production output on 8 Dec 2026 |

Do not infer measurements from source size. To collect exam evidence, save the complete build terminal output; in the output, identify the main entry and the separate `AgentPanel` chunk. Serve the production build with `npm run preview`, open browser DevTools → **Network**, enable **Disable cache**, select **Slow 3G**, reload `/agent`, and capture the separate JavaScript request and loading state. Also capture a normal-load request for comparison. Use the same browser, route and network profile for each screenshot.

## Hub cache timing evidence

The cache uses one key (`hubs:all`) with a 60-second TTL. A database read returns `X-Cache: MISS`; a cached response returns `X-Cache: HIT`. A hub update deletes the key so the next list call reads the database again.

The six values below were measured against the local backend with Node.js `fetch` and `performance.now()`; they are actual client timings, not Postman readings. Postman was not available in this session, so use the steps below to capture the required Postman screenshot and compare its timings on the same machine/database.

These are six small-sample localhost timings, so process scheduling and request setup can outweigh the cache difference. Treat them as an observation from this run, not a performance guarantee.

| Request | Cache result | Postman response time |
|---|---|---:|
| MISS 1 | `X-Cache: MISS` | 6.64 ms |
| MISS 2 | `X-Cache: MISS` | 6.80 ms |
| MISS 3 | `X-Cache: MISS` | 5.99 ms |
| HIT 1 | `X-Cache: HIT` | 7.64 ms |
| HIT 2 | `X-Cache: HIT` | 2.84 ms |
| HIT 3 | `X-Cache: HIT` | 2.88 ms |
| Average MISS | — | 6.48 ms |
| Average HIT | — | 4.45 ms |

To measure: wait at least 60 seconds (or restart the backend), issue `GET /api/v1/hubs` three times in Postman and verify the first response header is MISS and the next two are HIT. Let the cache expire/restart the backend before the next series. Record Postman's displayed times; repeat after a hub update to show invalidation.

## Scaling notes

With three backend processes behind a load balancer, each process has its own node-cache. One process can keep an old hub list while another has invalidated its own copy, so responses can differ until each local entry expires. The custom EventEmitter is also process-local: a parcel booking handled by one instance emits only to that instance's listener. It does not notify listeners running in the other two processes.

Redis can provide a shared cache so all instances read and invalidate the same hub data. A message broker such as RabbitMQ can accept parcel-booked events and distribute background work to notification consumers. Stateless API instances can then serve any request because authentication state is carried in the JWT and shared application data is stored outside each process. The current demo intentionally uses in-memory node-cache and EventEmitter to show their single-process behavior.

## Testing and examination evidence

The source project includes backend routes and frontend controls for these checks. With MongoDB configured, dependencies installed and hubs seeded, verify:

Implementation verification performed on 8 Dec 2026: the Vite production build passed and emitted the separate AgentPanel chunk; backend JavaScript passed `node --check`; frontend and backend `npm audit` each reported zero advisories; API integration checks passed for health, registration (including ignoring a client-supplied role), login, cache MISS/HIT/invalidation, weight rejection, standard/express prices, customer parcel listing, cancellation, forbidden role access, and valid/invalid status transitions. The asynchronous notification logs also showed the request finishing before the delayed notification completion. A temporary local MongoDB was used for these checks and its test data was removed afterward.

1. Start the backend and frontend; request `/api/v1/health` and confirm the browser app loads.
2. Register a customer, log in, confirm a protected page redirects to login when signed out, then log in again.
3. Load the hubs in booking, verify a paused hub is unavailable, submit standard and express bookings, and compare the server charge with the formula.
4. Load My Parcels, change filters without a network request, cancel a booked parcel, and verify its state changes in place.
5. Try invalid weights and non-operational hubs. Use an agent account to advance statuses in order and change hub availability; verify a customer receives 403 from agent-only API routes.
6. Check `X-Cache` MISS/HIT and invalidation in Postman. For notification evidence, confirm the request log's completed response appears before `[NOTIFY] done` (about two seconds after `[NOTIFY] start`).
7. Run `npm run build` in `frontend`; use the bundle and DevTools instructions above for the lazy chunk evidence.

For the practical report, capture the login/register screen, customer overview, booking form with the estimate and confirmation tracking ID, parcel list and filter, agent status controls, API responses/cache headers, async notification log, and the build chunk evidence. Add a short caption to each screenshot, then export/print the report to PDF. Use only screenshots and measurements collected from your own running instance; redact tokens and database credentials.

## Git reminder

Review the project locally before deciding what to stage. No commit, push, or GitHub publishing step is part of this project workflow.
