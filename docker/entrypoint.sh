#!/bin/sh
set -e

mkdir -p "$(dirname "${DATABASE_PATH:-/data/loop.db}")"

# Start Bun API server in background
bun run apps/api/index.ts &

# Start Caddy in foreground (keeps container alive)
exec caddy run --config /etc/caddy/Caddyfile
