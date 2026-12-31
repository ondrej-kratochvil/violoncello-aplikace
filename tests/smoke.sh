#!/usr/bin/env bash
# Kouřový test: všechny stránky přes vestavěný server PHP vrátí 200, celé HTML a žádné varování.
# Použití: bash tests/smoke.sh [php] [port]
set -euo pipefail
cd "$(dirname "$0")/.."
PHP="${1:-php}"
PORT="${2:-8281}"
LOG="$(mktemp)"
"$PHP" -d error_reporting=32767 -d display_errors=1 -S "127.0.0.1:$PORT" >"$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -f "$LOG"' EXIT
for _ in $(seq 1 50); do curl -sf -o /dev/null "http://127.0.0.1:$PORT/index.php" && break; sleep 0.2; done
fail=0
for page in *.php dev/tests/test.php; do
    body="$(curl -s -w '\n%{http_code}' "http://127.0.0.1:$PORT/$page")"
    code="${body##*$'\n'}"
    if [ "$code" != 200 ] || ! grep -q '</html>' <<<"$body" || grep -qE '(Warning|Notice|Deprecated|Fatal error|Parse error)</b>:' <<<"$body"; then
        echo "CHYBA $page (stav $code)"; fail=1
    else
        echo "ok $page"
    fi
done
exit $fail
