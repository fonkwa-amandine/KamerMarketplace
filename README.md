# KamerMarketplace 🇨🇲

Secondhand marketplace for Cameroon — full-stack monorepo.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser                                                │
│   ├── :3000  frontend/   (Next.js 14 — marketplace)     │
│   └── :3001  admin/      (Next.js 14 — admin panel)     │
└──────────────────┬──────────────────────────────────────┘
                   │ HTTPS / Bearer token (Firebase ID token)
┌──────────────────▼──────────────────────────────────────┐
│  :4000  gateway/   (Node/Express)                        │
│   • Firebase Admin token verification                   │
│   • Helmet · CORS · Rate limiting · Compression         │
│   • Cloudinary image upload (min 3 photos)              │
│   • Proxies to Spring Boot with X-Internal-Secret       │
└──────────────────┬──────────────────────────────────────┘
                   │ X-Internal-Secret (internal only)
┌──────────────────▼──────────────────────────────────────┐
│  :8080  backend/   (Spring Boot 3 / Java 21)             │
│   • InternalSecretFilter — blocks direct access         │
│   • ROLE_USER / ROLE_ADMIN via admin_users table        │
│   • Flyway migrations, JPA, HikariCP                    │
└──────────────────┬──────────────────────────────────────┘
                   │ JDBC
┌──────────────────▼──────────────────────────────────────┐
│  :5432  postgres   (PostgreSQL 16)                       │
│   • users · categories · listings · listing_images      │
│   • admin_users · FTS index · min-3-images trigger      │
└─────────────────────────────────────────────────────────┘
```

## Quick start

### 1 — Prerequisites
- Docker Desktop (or Docker Engine + Compose v2)
- Firebase project with **Phone Authentication** enabled
- Cloudinary account (free tier is enough)

### 2 — Environment variables

```bash
cp .env.example .env
```

Fill in all values. The critical ones:

| Variable | Where to get it |
|---|---|
| `INTER_SERVICE_SECRET` | `openssl rand -hex 32` |
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | Firebase console → Project settings → Service accounts → Generate key, then `base64 -w0 key.json` |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase console → Project settings → Web app |
| `CLOUDINARY_*` | cloudinary.com → Dashboard |

### 3 — Start everything

```bash
make up
# or without make:
docker compose up --build -d
```

| Service | URL |
|---|---|
| Marketplace | http://localhost:3000 |
| Admin panel | http://localhost:3001 |
| API gateway | http://localhost:4000 |
| Postgres | localhost:5432 |

### 4 — Grant yourself admin access

After logging in on the marketplace (so your user row exists in Postgres):

```bash
make seed-admin UID=your_firebase_uid
# or:
docker compose exec postgres psql -U kamer_user -d kamer_marketplace \
  -c "INSERT INTO admin_users (firebase_uid) VALUES ('YOUR_UID');"
```

Then log in at http://localhost:3001 with the same phone number.

### 5 — Local development (without Docker)

```bash
# Terminal 1 — Postgres only
docker compose up postgres -d

# Terminal 2 — Spring Boot
cd backend && mvn spring-boot:run

# Terminal 3 — Express gateway
cd gateway && npm install && npm run dev

# Terminal 4 — Next.js marketplace
cd frontend && npm install && npm run dev

# Terminal 5 — Next.js admin
cd admin && npm install && npm run dev
```

## Security design

| Layer | Mechanism |
|---|---|
| Frontend auth | Firebase Phone OTP (SMS) |
| Route protection | Next.js edge middleware (cookie check) |
| API authentication | Firebase ID token verified by Express (Firebase Admin SDK, checkRevoked=true) |
| Service isolation | Spring Boot only accepts requests with the correct `X-Internal-Secret` header — never exposed to internet |
| Admin role | `admin_users` table in Postgres — row presence = admin. Checked on every request by `InternalSecretFilter`. |
| Rate limiting | 100 req/15 min general · 10 req/15 min auth · 30 uploads/hour |
| Image safety | Cloudinary upload enforces min 3 / max 5 images, max 5 MB each, auto-compressed for low bandwidth |
| Guest access | Unauthenticated requests see max 3 listings — enforced in `ListingService` |
| Secrets | Never committed — all in `.env` which is gitignored |

## Useful commands

```bash
make logs              # tail all service logs
make logs-gateway      # tail gateway only
make db-shell          # open psql
make seed-admin UID=x  # grant admin role
make down              # stop all containers
```
