# Sprint 14 — Secure Authentication & JWT Integration (Track B: Fullstack)

A "walking skeleton" MVP: unstyled but fully wired end-to-end authentication.
A user can register, log in, get redirected to a protected dashboard, and be
kicked back to `/login` if they try to access it without a valid token.

## Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose), bcryptjs, jsonwebtoken — all ES modules (`import`/`export`)
- **Frontend:** React (Vite), React Router, Axios, Context API for global auth state

## Project Structure
```
project/
├── backend/
│   ├── models/User.js         # Mongoose schema, pre-save bcrypt hashing
│   ├── middleware/auth.js     # JWT verification middleware
│   ├── routes/auth.js         # /api/auth/register, /login, /me
│   ├── routes/tasks.js        # example protected data route
│   ├── server.js              # app entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js      # axios instance, attaches JWT header
│   │   ├── context/AuthContext.jsx   # global auth state (user, login, register, logout)
│   │   ├── components/ProtectedRoute.jsx
│   │   ├── pages/Login.jsx
│   │   ├── pages/Register.jsx
│   │   ├── pages/Dashboard.jsx
│   │   ├── App.jsx            # routes: /login /register /dashboard
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── Prompts.md
```

## Local Setup

### 1. Backend
```bash
cd backend
# .env is already here - just open it and fill in your real MONGO_URI
# (MongoDB Atlas) and a random JWT_SECRET. It only holds MONGO_URI,
# JWT_SECRET, PORT - nothing else. It's gitignored, so it's safe to edit.
npm install
npm run dev        # nodemon, http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
# .env is already here with VITE_API_BASE_URL=http://localhost:5000/api
npm install
npm run dev         # http://localhost:5173
```

### 3. Try it
1. Go to `http://localhost:5173/dashboard` while logged out → you get bounced to `/login` (route guard working).
2. Register a new account at `/register`.
3. You're redirected to `/dashboard`, which shows your name/email/UID pulled from the JWT, and pulls a list from the protected `/api/tasks` endpoint.
4. Open MongoDB Atlas → your collection → confirm the `password` field is a bcrypt hash (starts with `$2a$` / `$2b$`), never plain text.

## How Auth Works
1. **Register:** client POSTs `{name, email, password}` to `/api/auth/register`. The Mongoose `pre('save')` hook in `models/User.js` salts + hashes the password with bcrypt before it ever touches the database.
2. **Login:** client POSTs `{email, password}` to `/api/auth/login`. Server looks up the user, calls `user.comparePassword()` (bcrypt.compare), and if it matches, signs a JWT containing `{id, name, email}`.
3. **Client storage:** the JWT is stored in `localStorage` and attached as `Authorization: Bearer <token>` on every subsequent request via an axios interceptor (`src/api/client.js`).
4. **Protected routes (backend):** `middleware/auth.js` verifies the JWT signature/expiry on incoming requests before allowing access to endpoints like `/api/tasks`.
5. **Protected routes (frontend):** `components/ProtectedRoute.jsx` checks global auth state (populated via `AuthContext`, which validates the stored token against `/api/auth/me` on load). No valid user → redirect to `/login`.

## Deployment

### Backend → Render
1. Push `backend/` to GitHub.
2. New Web Service on Render, connect the repo, root directory `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables in Render's dashboard: `MONGO_URI`, `JWT_SECRET`, `PORT`.
5. CORS is wide open (`app.use(cors())` in `backend/server.js`) — no origin allow-list to edit, any frontend can call the API. If you ever need a different token lifetime, edit `expiresIn: '7d'` in `backend/routes/auth.js`.
6. In MongoDB Atlas → Network Access, whitelist `0.0.0.0/0` (or Render's IPs) so the deployed server can reach the DB.

### Frontend → Vercel
1. Push `frontend/` to GitHub (can be same repo, different root directory).
2. New Project on Vercel, root directory `frontend`, framework preset "Vite".
3. Add environment variable `VITE_API_BASE_URL` = your Render backend URL + `/api`.
4. Deploy. Once you have the Vercel URL, go back to Render and update `CLIENT_ORIGIN` to match it (comma-separate multiple origins if needed), then redeploy the backend.

### Common gotchas (see FAQ in the assignment doc)
- Env vars not working on Vercel/Render → they must be added in the platform's dashboard, not just your local `.env` (which is gitignored and never gets deployed).
- Render free tier cold starts → first login after inactivity can take ~50s. Expected, not a bug.

## QA Demo Checklist
- [ ] Register a new user on camera
- [ ] Show MongoDB Atlas collection, point out the hashed `password` field
- [ ] Log in with that account
- [ ] Show redirect to `/dashboard`
- [ ] Try to hit `/dashboard` in a logged-out/incognito tab → show redirect to `/login`
- [ ] Narrate the whole flow (voiceover required)
