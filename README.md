# binlink — URL Shortener

A full-stack URL shortener with user accounts. Sign up, create custom short links, and track how many times each one is visited.

**Stack:** React 19 + Vite + React Router (frontend), Express 5 + SQLite via better-sqlite3 (backend), argon2 password hashing, cookie sessions.

## Getting started

```bash
# 1. Backend
cd server
npm install
cp .env.example .env   # then set a real SESSION_SECRET
npm run dev            # http://localhost:3000

# 2. Frontend (in a second terminal, from the project root)
npm install
npm run dev            # http://localhost:5173, proxies /api to :3000
```

The SQLite database (`server/database.db`) is created automatically on first run.

## API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/signup` | — | Create an account (`email`, `password` 8+ chars) |
| POST | `/api/login` | — | Log in |
| POST | `/api/logout` | — | Log out |
| GET | `/api/me` | ✓ | Current user |
| GET | `/api/links` | ✓ | Your links |
| GET | `/api/links/all` | ✓ | All links with owner emails |
| POST | `/api/createlink` | ✓ | Create a link (`url`, `short` 3–32 chars of `A-Z a-z 0-9 - _`) |
| DELETE | `/api/links/:id` | ✓ | Delete one of your links |
| GET | `/api/go/:short` | — | Redirect to the original URL and count the visit |
