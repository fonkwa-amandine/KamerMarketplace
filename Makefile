# ── KamerMarketplace — developer shortcuts ──────────────────────────────────
.PHONY: up down build logs db-shell gateway-shell backend-shell seed-admin

## Start all services (build images if needed)
up:
	docker compose up --build -d

## Stop all services
down:
	docker compose down

## Rebuild all images without cache
build:
	docker compose build --no-cache

## Tail logs for all services
logs:
	docker compose logs -f

## Tail logs for a specific service: make logs-gateway
logs-%:
	docker compose logs -f $*

## Open a psql shell inside the postgres container
db-shell:
	docker compose exec postgres psql -U $${DATABASE_USER:-kamer_user} -d kamer_marketplace

## Open a shell inside the gateway container
gateway-shell:
	docker compose exec gateway sh

## Open a shell inside the backend container
backend-shell:
	docker compose exec backend sh

## Grant admin role to a Firebase UID
## Usage: make seed-admin UID=your_firebase_uid
seed-admin:
	docker compose exec postgres psql -U $${DATABASE_USER:-kamer_user} -d kamer_marketplace \
	  -c "INSERT INTO admin_users (firebase_uid) VALUES ('$(UID)') ON CONFLICT DO NOTHING;"
	@echo "Admin role granted to $(UID)"

## Run frontend dev server locally
frontend-dev:
	cd frontend && npm run dev

## Run admin dev server locally
admin-dev:
	cd admin && npm run dev

## Run gateway dev server locally
gateway-dev:
	cd gateway && npm run dev
