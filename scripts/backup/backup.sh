#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/../.."

mkdir -p backups

TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
BACKUP_FILE="backups/fintrack_${TIMESTAMP}.dump"

echo "Creating PostgreSQL backup..."

docker compose exec -T postgres sh -c \
  'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' \
  > "${BACKUP_FILE}.tmp"

mv "${BACKUP_FILE}.tmp" "$BACKUP_FILE"

echo "Backup completed successfully:"
ls -lh "$BACKUP_FILE"