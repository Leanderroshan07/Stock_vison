# Stock Vision

Real-time stock analytics and AI insights platform built with React (Vite), Express, MongoDB, and Socket.IO.

## Structure

- `client/` — React + Vite + Tailwind + Recharts frontend
- `server/` — Express + Mongoose + Socket.IO API with CSV price engine (`server/data/stocks/`)

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas URI)

## Environment Setup

Copy `server/.env.example` to `server/.env` and configure:
- `PORT` (default `5000`)
- `MONGO_URI`
- `JWT_SECRET`

## Run Locally

### Backend
```bash
cd server
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

