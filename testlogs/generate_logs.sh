#!/usr/bin/env bash
# Har 2 second mein testlogs/app.log mein ek nayi log line append karta hai —
# Live tab ke integration test ke liye. Band karne ke liye Ctrl+C.
# Usage: ./testlogs/generate_logs.sh [interval_seconds]

cd "$(dirname "$0")"
INTERVAL="${1:-2}"

MSGS=(
  "GET /api/v1/orders 200 11ms"
  "login success user=priya ip=10.2.1.9"
  "charge captured order=90%s amount=549"
  "job dequeued id=a1b3 retries=0"
  "WARN slow query 820ms table=orders"
  "WARN token about to expire user=amit"
  "ERROR connection refused upstream=redis"
  "GET /health 200 1ms"
  "cache hit ratio=0.94"
)

echo "appending to $(pwd)/app.log every ${INTERVAL}s (Ctrl+C to stop)"
i=0
while true; do
  msg=${MSGS[$((RANDOM % ${#MSGS[@]}))]}
  # shellcheck disable=SC2059
  printf "%s,$(printf "$msg" "$((i % 100))")\n" "$(date '+%Y-%m-%d %H:%M:%S')" >> app.log
  i=$((i + 1))
  sleep "$INTERVAL"
done
