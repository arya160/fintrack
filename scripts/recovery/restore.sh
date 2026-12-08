#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/../.."

if [ "$#" -ne 1 ]; then
    echo "Usage: $0 <backup-file>"
    exit 1
fi

BACKUP_FILE="$1"
RESTORE_DB="fintrack_restore_test"

if [ ! -s "$BACKUP_FILE" ]; then
    echo "Backup file is missing or empty"
    exit 1
fi

echo "Preparing recovery test database..."

docker compose exec -T postgres sh -c \
  'dropdb -U "$POSTGRES_USER" --if-exists fintrack_restore_test &&
   createdb -U "$POSTGRES_USER" fintrack_restore_test'

echo "Restoring database..."

docker compose exec -T postgres sh -c \
  'pg_restore -U "$POSTGRES_USER" -d fintrack_restore_test --exit-on-error' \
  < "$BACKUP_FILE"

echo "Recovery completed successfully."

docker compose exec -T postgres sh -c \
  'psql -U "$POSTGRES_USER" -d fintrack_restore_test -c "\dt"'