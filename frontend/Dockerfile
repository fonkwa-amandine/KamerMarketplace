# ── Build stage ──────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ── Runtime stage ─────────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app
RUN addgroup -S kamer && adduser -S kamer -G kamer
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
RUN chown -R kamer:kamer /app
USER kamer
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
