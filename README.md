# QuickDine — Full-Stack Restaurant Booking Platform

A full-stack restaurant discovery and table reservation platform built with **React**, **TypeScript**, **Node.js**, **Express**, and **MongoDB**, featuring JWT authentication, role-based access control (User, Owner, Admin), and Cloudinary image uploads.

**Live Demo:** [quick-dine-kappa.vercel.app](https://quick-dine-kappa.vercel.app/)

---

## Architecture Overview

```text
QuickDine/
├── client/                  # React 19 + TypeScript + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth & application state context
│   │   ├── lib/             # Axios API client & utilities
│   │   └── pages/           # User, Owner, and Admin pages
│   └── .env.example
├── server/                  # Express 5 + TypeScript + Mongoose REST API
│   ├── config/              # MongoDB, Cloudinary, and Multer setup
│   ├── controllers/         # Auth, Restaurant, Booking, Owner, Admin handlers
│   ├── middlewares/         # JWT verification & role-based access guards
│   ├── models/              # Mongoose schemas (User, Restaurant, Booking)
│   ├── routes/              # REST API route modules
│   ├── seed.ts              # Database seed script
│   └── .env.example
└── render.yaml              # Render deployment blueprint
```

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios
- **Backend**: Node.js, Express 5, TypeScript, Mongoose, JWT (`jsonwebtoken`), `bcrypt`
- **Media & Storage**: MongoDB Atlas, Cloudinary, Multer
- **Deployment**: Vercel (`client/`), Render (`server/`)

## Data Models

- **`User`**: `name`, `email`, `password` (hashed), `phone`, `role` (`user | owner | admin`)
- **`Restaurant`**: `name`, `slug`, `description`, `cuisine`, `priceRange`, `rating`, `location`, `address`, `image`, `chef`, `tags`, `availableSlots`, `featured`, `owner`, `status` (`pending | approved | rejected`), `totalSeats`
- **`Booking`**: `user`, `restaurant`, `bookingDate`, `timeSlot`, `guests`, `specialRequest`, `status` (`pending | confirmed | cancelled | completed`)

## REST API Endpoints

| Group | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me` |
| **Restaurants** | `/api/restaurant` | `GET /`, `GET /featured`, `GET /:slug`, `GET /:restaurantId/bookings` |
| **Bookings** | `/api/bookings` | `POST /`, `GET /my`, `PUT /:id/cancel` |
| **Owner** | `/api/owner` | `GET /restaurant`, `POST /`, `PUT /`, `GET /bookings`, `PUT /bookings/:id/status` |
| **Admin** | `/api/admin` | Restaurant approval & platform administration routes |

## Local Setup

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Configure `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Run the backend:

```bash
npm run dev       # Development with tsx + nodemon
npm run build     # Compile TypeScript (tsc)
npm start         # Run compiled dist/server.js
```

### 2. Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run the frontend:

```bash
npm run dev       # Start Vite dev server
npm run build     # Type-check & production build
npm run lint      # Run ESLint
```

## Deployment

- **Backend**: Deployed on Render using `render.yaml` (`npm run build` -> `npm start`).
- **Frontend**: Deployed on Vercel (`client/vercel.json`) with `VITE_API_URL` pointing to the Render API.
