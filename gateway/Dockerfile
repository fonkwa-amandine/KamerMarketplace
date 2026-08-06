# ── Build stage ──────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production=false
COPY . .
RUN npm run build

# ── Runtime stage ─────────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app
RUN addgroup -S kamer && adduser -S kamer -G kamer
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package.json .
RUN chown -R kamer:kamer /app
USER kamer
EXPOSE 4000
CMD ["node", "dist/index.js"]
