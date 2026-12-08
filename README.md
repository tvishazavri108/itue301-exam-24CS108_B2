# MediSlot Clinic Appointment Booking System

A full-stack MERN clinic appointment booking and queue management platform built with React (Vite), Express.js, and MongoDB (Mongoose), featuring JWT authentication, role-based access control, lazy-loaded routes, in-memory caching with `node-cache`, and event-driven background notifications via Node.js `EventEmitter`.

---

## Project Structure

```text
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/db.js
│   ├── controllers/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── index.html
    └── src/
        ├── api/client.js
        ├── components/
        ├── context/AuthContext.jsx
        └── pages/
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Start a local MongoDB service (`mongod`) or create a MongoDB Atlas cluster.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   PORT=5050
   MONGO_URI=mongodb://localhost:27017/medislot
   JWT_SECRET=your_strong_jwt_secret
   ```
3. Seed sample doctors (at least 3, including 1 unavailable doctor) and a default doctor login (`doctor@medislot.com` / `Doctor@123`):
   ```bash
   cd backend
   npm install
   npm run seed
   ```

### 2. Backend Run Instructions
The backend starts with `node server.js` or `npm start`:
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API listens on `http://localhost:5050` (or your configured `PORT`) under `/api/v1/`.

### 3. Frontend Run Instructions
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5050/api/v1
   ```
2. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   cd frontend
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Measurement

Measured with `npm run build` (`vite build`) before and after splitting `DoctorPanel` with `React.lazy(() => import('./pages/DoctorPanel'))` and `<Suspense>`:

| Build Variant | Main JS Bundle (`index-*.js`) | Separate `DoctorPanel` Chunk | Notes |
| --- | --- | --- | --- |
| Before `React.lazy` (eager import) | 277.25 kB (gzip: 87.54 kB) | None (bundled in main chunk) | 50 modules transformed |
| After `React.lazy` + `Suspense` | 282.14 kB (gzip: 88.80 kB) | `DoctorPanel-DScrN21Y.js` — 1.46 kB (gzip: 0.66 kB) | 51 modules transformed; `DoctorPanel` only downloads when `/doctor` is visited |

---

## Task 3: Richardson Maturity Model Level

This API reaches **Richardson Maturity Model Level 2 (Resources + HTTP Verbs + Status Codes)**. Every domain entity exposes dedicated resource URIs (such as `/api/v1/doctors` and `/api/v1/appointments/:id/cancel`) paired with semantic HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while omitting Level 3 HATEOAS hypermedia links.

---

## Task 5(b): `GET /api/v1/doctors` Cache Timing Table

> Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times in Postman once MongoDB is connected:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _[measure in Postman]_ | _[measure in Postman]_ |
| 2 | _[measure in Postman]_ | _[measure in Postman]_ |
| 3 | _[measure in Postman]_ | _[measure in Postman]_ |
| **Average** | **_[avg MISS ms]_** | **_[avg HIT ms]_** |

**Interpretation:** Cached `HIT` responses are served directly from in-memory `node-cache` without a MongoDB round-trip or BSON deserialization, significantly lowering latency compared to `MISS` requests.

---

## Task 5(d): Multi-Instance Scaling Analysis

Running 3 Express instances behind a load balancer breaks stateful in-process assumptions because each instance maintains isolated memory: `node-cache` invalidations (`PATCH /api/v1/doctors/:id`) only clear one instance's cache while the other two serve stale doctor availability, and the in-process `EventEmitter` couples background reminders to the HTTP worker so crashes or restarts drop pending jobs. Furthermore, a read-then-write slot-clash check (`findOne` followed by `create`) across separate instances creates a TOCTOU race condition where two concurrent bookings for the same slot can both pass the check before either inserts. To preserve stateless service design, replace `node-cache` with a shared Redis cache, offload `EventEmitter` reminders to a durable external message broker/queue (such as BullMQ/Redis or RabbitMQ), and enforce slot uniqueness atomically in MongoDB using a partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'`.
