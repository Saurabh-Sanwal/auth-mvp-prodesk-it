# Prompts.md — AI Usage Log

This log documents the AI-assisted prompts used while building the Sprint 14
walking-skeleton MVP (Track B: Fullstack Auth), per the submission requirement
to commit an AI log.

---

### Prompt 1
**Ask:** Build the Sprint 14 Track B fullstack MVP — Node/Express backend with
Mongoose User schema, bcrypt password hashing on save, JWT-based
register/login endpoints, auth middleware protecting a sample data route, and
a React (Vite) frontend with Login/Register/Dashboard pages, global auth
state, and a route guard that redirects unauthenticated users away from
`/dashboard`. Package everything into `backend/` and `frontend/` folders with
a README and this Prompts.md file, delivered as a zip.

**What was generated:**
- `backend/models/User.js` — Mongoose schema with a `pre('save')` hook that
  salts and hashes the password using bcryptjs before persisting.
- `backend/middleware/auth.js` — verifies `Authorization: Bearer <token>`
  headers and attaches the decoded payload to `req.user`.
- `backend/routes/auth.js` — `/register`, `/login`, `/me` endpoints; signs a
  JWT on successful auth.
- `backend/routes/tasks.js` — example protected endpoint gated by the auth
  middleware, to prove the protected pipeline works end-to-end.
- `backend/server.js` — Express app wiring, CORS config, Mongoose connection.
- `frontend/src/context/AuthContext.jsx` — global auth state (user, loading,
  register, login, logout), validates any stored token against `/auth/me` on
  app load.
- `frontend/src/components/ProtectedRoute.jsx` — route guard; redirects to
  `/login` if there's no authenticated user.
- `frontend/src/pages/Login.jsx`, `Register.jsx`, `Dashboard.jsx` — functional
  forms wired to the AuthContext; deliberately unstyled per the "walking
  skeleton" scope (state/handlers work, no design polish).
- `frontend/src/api/client.js` — axios instance with a request interceptor
  that attaches the stored JWT to every call.

---

### Prompt 2
**Ask:** "use import export" — convert the backend from CommonJS
(`require`/`module.exports`) to ES module syntax (`import`/`export`) to match
the style used throughout the React frontend.

**What was generated:**
- Added `"type": "module"` to `backend/package.json`.
- Rewrote `models/User.js`, `middleware/auth.js`, `routes/auth.js`,
  `routes/tasks.js`, and `server.js` to use `import ... from '...'` and
  `export default` / named exports instead of `require`/`module.exports`.
- Updated all relative imports to include explicit `.js` extensions
  (required by Node's native ESM resolver, unlike CommonJS).

---

### Prompt 3
**Ask:** What is an HTTP header, in this project specifically?

**Answer:** A header is a small piece of metadata sent alongside a request or
response — not the actual data, just info *about* it (who's asking, what
format is expected, whether they're authorized). It's a key-value pair, e.g.
`Content-Type: application/json`. In this project the header that matters
most is `Authorization`, sent by the frontend on every API call after login.

---

### Prompt 4
**Ask:** How is the `Authorization` header specifically used for
authentication in `middleware/auth.js` and `api/client.js`?

**Answer:**
- `frontend/src/api/client.js` attaches it on the way out, via an axios
  request interceptor:
  ```js
  config.headers.Authorization = `Bearer ${token}`;
  ```
- `backend/middleware/auth.js` reads it on the way in:
  ```js
  const authHeader = req.headers.authorization || '';
  ```
- The value is the literal string `"Bearer eyJhbGciOi..."` — scheme, a
  space, then the JWT. `Bearer` is a standard scheme name (RFC 6750) meaning
  "whoever holds this token is authorized," no extra proof required.

---

### Prompt 5
**Ask:** Why does `middleware/auth.js` use `.split(' ')` on the header, and
what does the split method actually do here?

**Answer:** The header arrives as one single string, `"Bearer <token>"`.
`.split(' ')` is a plain JS string method that breaks a string into an array
wherever it finds the separator you give it — here, a space character:
```js
const [scheme, token] = authHeader.split(' ');
// "Bearer eyJhbGciOi..." -> ["Bearer", "eyJhbGciOi..."]
```
Array destructuring then pulls the two pieces into `scheme` and `token`. The
middleware checks `scheme === 'Bearer'` to reject malformed headers before
ever calling `jwt.verify(token, ...)`.

---

### Prompt 6
**Ask:** What's the difference between a request header and a response
header, in terms of where each one shows up in this project's auth flow?

**Answer:**
- **Request header** — sent client → server, describing the request. Here:
  the `Authorization: Bearer <token>` header the frontend attaches to every
  call after login.
- **Response header** — sent server → client, describing the response (e.g.
  `Content-Type`, `Access-Control-Allow-Origin`). This project does **not**
  send the JWT back as a response header — it's returned once, in the JSON
  *body* of `/register` or `/login`, and the client is responsible for
  storing it and resending it as a request header from then on.

---

### Prompt 7
**Ask:** What is CORS, and why does `backend/server.js` need `app.use(cors())`
at all?

**Answer:** CORS (Cross-Origin Resource Sharing) is a browser security rule:
by default, JS running on one origin (e.g. `http://localhost:5173`) can't
call an API on a different origin (e.g. `http://localhost:5000`) unless that
API says it's allowed. It's enforced by the *browser*, not Express — tools
like Postman ignore it entirely. `app.use(cors())` with no options tells the
browser this API allows requests from any origin, which is why the frontend
can call it at all instead of getting blocked client-side.

---

### Prompt 8
**Ask:** What does `credentials` mean in a CORS config, and does this
project need it?

**Answer:** `credentials: true` tells the browser it's allowed to send
cookies/auth headers cross-origin, and lets the response be read even when
credentials were attached. This project sends the JWT manually via the
`Authorization` header, not cookies, so it doesn't strictly need
`credentials: true` — the current setup (`app.use(cors())`, wide open, no
credentials flag) is intentionally simple for this reason.

---

### Prompt 9
**Ask:** Trim the backend `.env` down to only three variables — `MONGO_URI`,
`JWT_SECRET`, `PORT` — remove `JWT_EXPIRES_IN` and `CLIENT_ORIGIN` entirely.

**What was generated:**
- `backend/.env` now only lists `MONGO_URI`, `JWT_SECRET`, `PORT`.
- `routes/auth.js` — JWT expiry hardcoded as `expiresIn: '7d'` in
  `signToken()` instead of reading `process.env.JWT_EXPIRES_IN`.
- `server.js` — CORS simplified to `app.use(cors())` (no origin allow-list),
  instead of reading `process.env.CLIENT_ORIGIN`.

---

### Prompt 10
**Ask:** Rename `backend/.env.example` and `frontend/.env.example` to `.env`
directly, so the files are ready to use as soon as the zip is extracted,
instead of requiring a manual `cp .env.example .env` step.

**What was generated:**
- `backend/.env.example` → `backend/.env` (still gitignored, still just a
  template with placeholder values to fill in).
- `frontend/.env.example` → `frontend/.env` (already has the correct local
  default, `VITE_API_BASE_URL=http://localhost:5000/api`).
- Removed the `allowedOrigins` array from `backend/server.js` entirely,
  replacing the origin-restricted `cors({...})` call with plain
  `app.use(cors())` — see Prompt 9.

---

## Notes for reviewers
- No AI-generated code was accepted blindly — password hashing (`bcrypt.hash`
  in `pre('save')`) and JWT verification (`jwt.verify` in the middleware) were
  checked manually against bcryptjs/jsonwebtoken docs before treating them as
  final.
- `backend/.env` and `frontend/.env` are gitignored and come pre-created in
  this zip as templates — placeholder values (`MONGO_URI`, `JWT_SECRET`)
  still need to be filled in with real ones before running the app.
- CORS is intentionally wide open (`app.use(cors())`) and token lifetime is
  hardcoded (`'7d'` in `backend/routes/auth.js`) rather than env-driven — see
  Prompts 9 and 10 above if either needs to change later.
