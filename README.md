g# PulseWorks AI

A responsive workspace dashboard built with React and Vite. It includes a live connection-status banner, task overview and filters, and a task form with strict client-side Zod validation.

## Backend API

The Express API lives in `server/` and uses MongoDB through Mongoose. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Configure `CORS_ORIGINS` as a comma-separated list of trusted frontend origins.

- `npm run server` — start the API.
- `npm run server:dev` — start the API with Node watch mode.
- `GET /api/health` — check API and database status.
- `/api/tasks` and `/api/users` — CRUD endpoints (GET collection/item, POST, PATCH item, DELETE item).

The API currently has no authentication; CORS only restricts browser-origin access and is not an authorization mechanism. Add authentication and authorization before exposing data to untrusted clients.

## Getting started

1. Copy `.env.example` to `.env.local` and set any environment values you need.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run start`.

## Available scripts

- `npm run start` — start the Vite development server.
- `npm run build` — create a production build.
- `npm run lint` — run ESLint.
- `npm run preview` — preview the production build.
