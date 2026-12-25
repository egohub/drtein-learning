#!/bin/sh
# Tests the database rules on a throwaway local PostgreSQL. Needs initdb and psql on the PATH, or PG_BIN.
set -e
here=$(cd "$(dirname "$0")/.." && pwd); [ -n "$PG_BIN" ] && PATH="$PG_BIN:$PATH"
export LC_ALL=en_US.UTF-8 # macOS refuses to start the server without a locale.
dir=$(mktemp -d); trap 'pg_ctl -D "$dir/db" -m immediate stop >/dev/null 2>&1; rm -rf "$dir"' EXIT
initdb -D "$dir/db" -U postgres -A trust --locale=C --encoding=UTF8 >/dev/null
pg_ctl -D "$dir/db" -o "-k $dir -c listen_addresses=''" -l "$dir/log" -w start >/dev/null || { cat "$dir/log"; exit 1; }
for f in "$here/tests/stubs.sql" "$here"/migrations/*.sql "$here/seed.sql" "$here/tests/rules.sql"; do
  psql -h "$dir" -U postgres -v ON_ERROR_STOP=1 -q -t -f "$f" >"$dir/out" 2>"$dir/err" || { echo "$(basename "$f"):"; cat "$dir/err"; exit 1; }
done
tail -1 "$dir/out"
