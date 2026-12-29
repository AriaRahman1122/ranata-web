#!/usr/bin/env bash
# Mengirim status penerbitan ke admin: kabari.sh <membangun|tayang|gagal> [pesan]
set -euo pipefail
isi=$(jq -nc --arg job "$JOB_ID" --arg status "$1" --arg pesan "${2:-}" --arg run_url "$RUN_URL" \
  '{job: $job, status: $status, run_url: $run_url} + (if $pesan == "" then {} else {pesan: $pesan} end)')
curl --fail --silent --show-error --retry 4 --retry-all-errors --max-time 20 \
  -H "Content-Type: application/json" -H "x-ranata-rahasia: $STATUS_SECRET" -d "$isi" "$STATUS_URL"
