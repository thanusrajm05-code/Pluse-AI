g# PulseWorks AI

A responsive workspace dashboard built with React and Vite. It includes a live connection-status banner, task overview and filters, and a task form with strict client-side Zod validation.

## Backend API

The React/Vite application lives in `Frontend/`. The Express API lives in `Backend/` and uses MongoDB through Mongoose. Set `MONGODB_URI` in `Backend/.env` to your MongoDB connection string. Configure `CORS_ORIGINS` there as a comma-separated list of trusted frontend origins.

- `npm run server` — start the API.
- `npm run server:dev` — start the API with Node watch mode.
- `GET /api/health` — check API and database status.
- `/api/tasks` and `/api/users` — CRUD endpoints (GET collection/item, POST, PATCH item, DELETE item).

The API currently has no authentication; CORS only restricts browser-origin access and is not an authorization mechanism. Add authentication and authorization before exposing data to untrusted clients.

### Task image attachments

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `Backend/.env`. Keep these values server-side; never prefix them with `VITE_` or commit them. Task creation accepts up to 5 image attachments, each no larger than 5 MB. Images are uploaded to Cloudinary over HTTPS, and their secure URLs are saved in the task's `attachments` array in MongoDB. Creating tasks without attachments does not require Cloudinary credentials.

## Getting started

1. Install dependencies from the repository root with `npm install`.
2. Set any frontend values in `Frontend/.env.local` (for example, `VITE_API_BASE_URL` and `VITE_GROQ_API_KEY`).
3. Set backend values in `Backend/.env`.
4. Start the frontend with `npm run start`.

## Available scripts

- `npm run start` — start the Vite development server.
- `npm run build` — create a production build.
- `npm run lint` — run ESLint.
- `npm run preview` — preview the production build.
