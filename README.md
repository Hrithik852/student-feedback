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

This project is configured to be deployed as a single unified service (e.g., on Render, Heroku, or Railway).

1. Set your environment variables in your hosting provider (e.g., `NODE_ENV=production`, `PORT=5000`, `MONGODB_URI`).
2. Run the build script: `npm run build`
3. Start the server: `npm start`

When `NODE_ENV=production`, the Express backend automatically serves the compiled static assets from `apps/frontend/dist`. 

## 📚 Tech Stack

- **Frontend:** React 18, Vite, React Router, TailwindCSS, Axios
- **Backend:** Node.js, Express, MongoDB, ImageKit

---
Built for college coursework ✨
