#!/usr/bin/env bash
# TIGARD CARS dev-server recovery helper.
# Sandbox recycles sometimes wipe node_modules and .env while keeping source
# and the SQLite database. This script restores both if missing and starts the
# dev server detached on 0.0.0.0:3000. Run it again any time; it is idempotent.
set -u
cd "$(dirname "$0")/.." || exit 1

# 1. Dependencies
if [ ! -x node_modules/.bin/next ]; then
  echo "[recover] node_modules missing — installing dependencies..."
  npm install --no-audit --no-fund || exit 1
else
  echo "[recover] node_modules OK"
fi

# 2. Environment file (generate only when absent; never overwrite existing keys)
if [ ! -f .env ]; then
  echo "[recover] .env missing — generating fresh secrets..."
  AUTH=$(openssl rand -hex 32)
  REV=$(openssl rand -hex 16)
  printf 'AUTH_SECRET="%s"\nREVIEW_KEY="%s"\n' "$AUTH" "$REV" > .env
  chmod 600 .env
else
  echo "[recover] .env OK"
fi

# 3. Database
if [ ! -f prisma/dev.db ]; then
  echo "[recover] ERROR: prisma/dev.db missing — cannot recover database."
  exit 1
fi
echo "[recover] database OK"

# 4. Server (start only if not answering)
if curl -s -o /dev/null --max-time 5 http://127.0.0.1:3000/; then
  echo "[recover] server already running on :3000"
else
  echo "[recover] starting dev server detached..."
  DATABASE_URL="file:$(pwd)/prisma/dev.db" setsid nohup npm run dev > dev.log 2>&1 < /dev/null &
  for i in $(seq 1 30); do
    sleep 2
    if curl -s -o /dev/null --max-time 5 http://127.0.0.1:3000/; then
      echo "[recover] server ready on :3000"
      exit 0
    fi
  done
  echo "[recover] ERROR: server did not come up within 60s — check dev.log"
  exit 1
fi
