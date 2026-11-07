# College Mini Project 🎓

A full-stack web application built with React, Vite, and Node.js. It features a robust monorepo structure designed to make development straightforward and production deployment effortless.

## 📁 Project Structure

```
mother-folder/
├── apps/
│   ├── frontend/          # React + Vite UI (TailwindCSS, React Router)
│   └── backend/           # Node.js + Express API (MongoDB, ImageKit)
├── package.json           # Root workspace configuration
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB

### Setup

```bash
# 1. Install dependencies for both frontend and backend
npm install

# 2. Setup environment variables (already created for you as .env)
# Review apps/backend/.env and apps/frontend/.env and configure your secrets.
```

### Development

Start the complete application (both frontend and backend) locally:

```bash
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## 🛠️ Commands

Run these commands from the root folder (`mother-folder`):

```bash
npm run dev              # Run both frontend & backend concurrently
npm run dev:frontend     # Run Frontend only
npm run dev:backend      # Run Backend only
npm run build            # Build the frontend for production
npm start                # Start the backend server (serves the frontend in production)
```

## 🌍 Production Deployment

The recommended deployment is one Node web service: Express serves the API and the
compiled Vite frontend from the same origin. The repository includes a
[`render.yaml`](./render.yaml) blueprint and a [`Dockerfile`](./Dockerfile).

### Render

1. Push the repository to GitHub and create a new Render Blueprint from the repository.
2. Render will use `render.yaml` to build with `npm install && npm run build` and start with `npm start`.
3. Set the required environment variables in the Render dashboard:
   - `MONGODB_URI`: a MongoDB Atlas connection string; allow Render's outbound IPs or
     use Atlas's approved network access configuration.
   - `CORS_ORIGIN`: the deployed service URL, such as `https://student-feedback.onrender.com`.
   - `JWT_SECRET`: a long random secret (Render generates one from the blueprint).
   - `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and `IMAGEKIT_URL_ENDPOINT`.
   - `EMAIL_USER` and `EMAIL_PASS` if email notifications are enabled.
4. Configure the Google OAuth authorized JavaScript origin to match the deployed URL.
5. Confirm `https://<service>.onrender.com/api/health` returns `{"status":"ok"}`.

The frontend uses `/api` by default, so no production frontend `.env` file is
needed for the unified deployment. For a separately hosted frontend, set
`VITE_API_URL=https://<backend-host>/api` at frontend build time.

### Local production check

```bash
npm install
npm run build
NODE_ENV=production npm start
```

Uploaded files stored on the service's local disk are not durable across redeploys
on most hosts. Configure the existing ImageKit integration for production media
storage rather than relying on the local `uploads` directory.

## 📚 Tech Stack

- **Frontend:** React 18, Vite, React Router, TailwindCSS, Axios
- **Backend:** Node.js, Express, MongoDB, ImageKit

---
Built for college coursework ✨
