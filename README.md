# Dev Portal

Internal developer portal — Next.js 14 + SQLite.

## Setup

```bash
npm install
```

Edit `.env.local`:
```
AUTH_SECRET=<random string 32+ chars>
CRON_SECRET=<secret untuk cron trigger>
```

Seed database (buat user admin + viewer + project awal):
```bash
npm run db:seed
```

Dev server:
```bash
npm run dev
# http://localhost:3000
```

Default accounts:
- `admin` / `admin123`  — full access
- `viewer` / `viewer123` — read only

## Health check (auto-ping)

Trigger manual via curl (untuk cron):
```bash
curl -H "x-cron-secret: <CRON_SECRET>" http://localhost:3000/api/health-check
```

### Windows Task Scheduler (setiap 5 menit)
```
Program: curl.exe
Arguments: -H "x-cron-secret: YOUR_SECRET" http://localhost:3000/api/health-check
```

### Vercel Cron (jika deploy ke Vercel)
Tambahkan di `vercel.json`:
```json
{
  "crons": [{ "path": "/api/health-check", "schedule": "*/5 * * * *" }]
}
```
*(Vercel akan inject header otomatis — update middleware untuk skip secret check)*

## Tambah project baru

Login sebagai admin → Admin → Projects → Tambah Project.

Field penting:
- **slug**: dipakai di URL `/projects/<slug>`
- **health_url**: endpoint yang di-ping (contoh: `http://10.0.0.5:3001/api/health`)
- **status_override**: `auto` (ikut ping), `up`/`down`/`maintenance` (manual)

## Deploy ke Windows Server

```bash
npm run build
```

Gunakan NSSM atau PM2:
```bash
pm2 start "npm start" --name dev-portal
pm2 save
```

Nginx reverse proxy ke port 3000.

## Struktur file

```
src/
  app/
    (auth)/login/         — halaman login
    (dashboard)/          — dashboard utama (protected)
    projects/[id]/        — detail project
    admin/users/          — kelola user (admin only)
    admin/projects/       — kelola project (admin only)
    api/
      auth/[...nextauth]/ — NextAuth handler
      projects/           — CRUD projects
      health-check/       — cron trigger endpoint
      users/              — CRUD users
  components/
    ProjectCard.tsx
    StatusBadge.tsx
    Sidebar.tsx
  lib/
    db.ts       — SQLite singleton
    auth.ts     — NextAuth config
    health.ts   — ping + log utilities
  types/index.ts
db/
  schema.sql    — DDL
  seed.ts       — seed data awal
```
