.PHONY: help db-up db-down db-reset db-shell dev api web

help:
	@echo "Target tersedia:"
	@echo "  make db-up     - Nyalakan PostgreSQL & Mailpit di Docker"
	@echo "  make db-down   - Matikan container Docker"
	@echo "  make db-reset  - Hapus volume DB lalu nyalakan ulang (eksekusi setup.sql)"
	@echo "  make db-shell  - Masuk ke psql di container cvkita-db"
	@echo "  make api       - Jalankan backend Go (go run ./cmd/api)"
	@echo "  make web       - Jalankan frontend Vite (npm run dev)"
	@echo "  make dev       - Nyalakan db + jalankan backend & frontend bersamaan"

db-up:
	docker compose up -d db mailpit

db-down:
	docker compose down

db-reset:
	docker compose down -v
	docker compose up -d db mailpit

db-shell:
	docker exec -it cvkita-db psql -U cvkita -d cvkita

api:
	cd backend && go run ./cmd/api

web:
	cd frontend && npm run dev

dev: db-up
	@echo "Backend: http://localhost:9292 | Frontend: http://localhost:5173 | Mailpit: http://127.0.0.1:8025"
	@trap 'kill 0' INT TERM EXIT; \
	(cd backend && go run ./cmd/api) & \
	(cd frontend && npm run dev) & \
	wait
