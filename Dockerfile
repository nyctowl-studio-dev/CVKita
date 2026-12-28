# --- Stage 1: Build Preact Frontend ---
FROM node:22-alpine AS frontend-builder
WORKDIR /src/frontend
ARG SKIP_TESTS=false

COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN if [ "$SKIP_TESTS" != "true" ]; then npm run typecheck && npm run lint --if-present; fi \
    && npm run build

# --- Stage 2: Build Go Backend ---
FROM golang:alpine AS backend-builder
WORKDIR /src/backend
ARG SKIP_TESTS=false

RUN apk add --no-cache git ca-certificates
COPY backend/go.mod backend/go.sum* ./
RUN go mod download
COPY backend/ ./
COPY --from=frontend-builder /src/frontend/dist ./dist

RUN if [ "$SKIP_TESTS" != "true" ]; then go vet ./... && go test ./...; fi \
    && CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/cvkita-api ./cmd/api

# --- Stage 3: Final Runtime Image ---
FROM alpine:3.21
WORKDIR /app

RUN apk add --no-cache ca-certificates tzdata \
    && adduser -D -H -u 10001 appuser \
    && mkdir -p /app/uploads \
    && chown -R appuser:appuser /app

COPY --from=backend-builder /out/cvkita-api /app/cvkita-api
COPY --from=backend-builder /src/backend/dist /app/dist
COPY --from=backend-builder /src/backend/migrations /app/migrations

USER appuser
EXPOSE 9292
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${APP_PORT:-9292}/api/health" >/dev/null || exit 1
CMD ["/app/cvkita-api"]
