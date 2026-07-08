#!/usr/bin/env bash
# Har interval mein app.log (app-local) mein ek line, aur har teesri tick pe
# app2.log (billing-service) mein bhi — multi-source live testing ke liye.
# Band karne ke liye Ctrl+C. Usage: ./testlogs/generate_logs.sh [interval_seconds]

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

BILLING_MSGS=(
  "invoice generated id=INV-9%s amount=1299"
  "payment webhook received gateway=razorpay"
  "GST calculated order=88%s tax=234"
  "WARN retry queue depth=12"
  "ERROR invoice pdf render failed id=INV-7%s"
  "refund processed order=77%s amount=349"
)

echo "appending to app.log (app-local) + app2.log (billing-service) every ${INTERVAL}s (Ctrl+C to stop)"
i=0
while true; do
  msg=${MSGS[$((RANDOM % ${#MSGS[@]}))]}
  # shellcheck disable=SC2059
  printf "%s,$(printf "$msg" "$((i % 100))")\n" "$(date '+%Y-%m-%d %H:%M:%S')" >> app.log
  if [ $((i % 3)) -eq 0 ]; then
    bmsg=${BILLING_MSGS[$((RANDOM % ${#BILLING_MSGS[@]}))]}
    # shellcheck disable=SC2059
    printf "%s,$(printf "$bmsg" "$((i % 100))")\n" "$(date '+%Y-%m-%d %H:%M:%S')" >> app2.log
  fi
  i=$((i + 1))
  sleep "$INTERVAL"
done
