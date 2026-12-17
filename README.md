# CloudPulse Monitor (MERN Stack)

Real-time service health and latency tracker built with MongoDB Atlas, Express, React (Vite), and Node.js.

## Features
- Live KPI summary cards (Total Services, Healthy, Degraded, Down, Average Latency)
- Full CRUD operations for monitored services and regional endpoints
- Real-time status updates (`Healthy`, `Degraded`, `Down`) and instant search/status filtering

## Local Setup
1. **Backend:** `cd backend && npm install`, add `MONGO_URI` and `PORT=5000` to `backend/.env`, then run `node server.js`.
2. **Frontend:** `cd frontend && npm install`, then run `npm run dev` and open `http://localhost:5173/`.

## Dashboard Preview  
<img width="1917" height="962" alt="Screenshot 2026-12-17 075358" src="https://github.com/user-attachments/assets/7bc725cf-8c47-404f-8b85-80bac802a18f" />
