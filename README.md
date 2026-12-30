# PitchCraft AI

> **From One Idea to a Powerful Business Plan.**

Full-stack SaaS web application built with React (Vite), Tailwind CSS, Recharts, Lucide React, Node.js + Express.js, Supabase Cloud PostgreSQL (Auth + RLS), Zod, and the server-side `@google/genai` SDK (`gemini-2.5-flash`, default currency `INR`).

## Monorepo Structure

```text
PITCHCRAFTAI/
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql   # Tables, triggers, RLS policies & safe seed data
├── scripts/
│   └── migrate.js                   # Node.js migration runner (direct PG + service role verify)
├── server/                          # Express.js API (JWT auth, Helmet, CORS, rate limit, Zod, Gemini)
│   └── src/
│       ├── config/                  # env.js, supabase.js
│       ├── middleware/              # auth.js, rateLimit.js, errorHandler.js
│       ├── routes/                  # dashboard.js, projects.js
│       ├── schemas/                 # projectSchemas.js (Zod)
│       ├── services/                # geminiService.js
│       └── index.js
├── client/                          # React + Vite + Tailwind + Recharts UI
│   └── src/
│       ├── components/              # AppShell, Logo, ProtectedRoute
│       ├── context/                 # AuthContext
│       ├── lib/                     # api.js, supabase.js, format.js
│       └── pages/                   # Landing, Auth, Dashboard, Projects, Wizard, Workspace, Pitch Deck, Settings
├── .env.example
└── package.json
```

## Quick Start

1. **Install dependencies** (requires Node.js 20+):
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   - Copy `.env.example` → `.env` (for the migration runner)
   - Copy `server/.env.example` → `server/.env` (set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY`)
   - Copy `client/.env.example` → `client/.env` (set ONLY `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`)

   > **Security:** Never place `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or `SUPABASE_DB_URL` in `client/.env` or any `VITE_*` variable.

3. **Apply database schema to Supabase Cloud**:
   - Recommended (automated DDL): set `SUPABASE_DB_URL` in `.env` and run:
     ```bash
     npm run migrate
     ```
   - Or paste `supabase/migrations/001_initial_schema.sql` into **Supabase Dashboard → SQL Editor → Run**, then verify with:
     ```bash
     npm run migrate:verify
     ```

4. **Start dev servers**:
   ```bash
   npm run dev
   ```
   - Client: `http://localhost:5173`
   - Server API: `http://localhost:5000/api/health`

## Deployment (Render)

- **Live Website:** `https://project1-8s50.onrender.com`
- **GitHub Repository:** `https://github.com/mamidiveeralakshmi/my.project1.git`
- Make sure `CLIENT_URL=https://project1-8s50.onrender.com` is set in your backend environment variables so CORS allows requests from the live site.
- Never commit `.env`, `server/.env`, or `client/.env` — all secret env files are ignored by `.gitignore`.
