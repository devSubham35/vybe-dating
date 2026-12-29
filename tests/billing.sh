#!/usr/bin/env bash
set -eu
export PATH="$(pg_config --bindir):$PATH"
export VYBE_TEST_SOCKET="$(mktemp -d /tmp/vybe-billing-XXXXXXXX)"
d="$VYBE_TEST_SOCKET"
trap 'pg_ctl -D "$d/data" stop -m fast >/dev/null || true; rm -rf "$d"' EXIT
initdb -D "$d/data" -A trust --locale=C -E UTF8 >/dev/null
pg_ctl -D "$d/data" -l "$d/log" -o "-k $d -h '' -p 5432" start >/dev/null
psql -X -h "$d" -U "$USER" -p 5432 -d postgres -v ON_ERROR_STOP=1 -q -c 'create schema neon_auth;create table neon_auth."user"(id uuid primary key);'
for file in drizzle/*.sql; do psql -X -h "$d" -U "$USER" -p 5432 -d postgres -v ON_ERROR_STOP=1 -q -f "$file"; done
node --import tsx tests/billing.cjs
