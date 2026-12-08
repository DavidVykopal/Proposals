#!/bin/bash
# Uploads a large file (e.g. a 2 h workshop video) into R2 bucket nox-konec-roku-media through the worker's
# multipart endpoint /_upload (90 MB parts, under the Workers 100 MB request limit). Served at /media/<key>.
# Usage: ./upload_media.sh <file> <key>      e.g. ./upload_media.sh am_full.mp4 workshop/am_full.mp4
# Token: macOS Keychain nox-konec-roku-upload (Worker secret UPLOAD_TOKEN, change: npm run cf:upload-token).
set -euo pipefail
FILE="$1"; KEY="$2"; TYPE="${3:-video/mp4}"
BASE="https://nox-konec-roku.studio-0b0.workers.dev/_upload"
TOKEN=$(security find-generic-password -a david -s nox-konec-roku-upload -w)
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
ID=$(curl -sf -X POST -H "x-upload-token: $TOKEN" "$BASE?action=create&key=$KEY&type=$TYPE" | python3 -c 'import sys,json;print(json.load(sys.stdin)["uploadId"])')
split -b 90m "$FILE" "$TMP/p_"
PARTS=""; SEP=""; N=0
for f in "$TMP"/p_*; do
  N=$((N+1))
  for try in 1 2 3; do
    R=$(curl -sf -X PUT -H "x-upload-token: $TOKEN" --data-binary @"$f" "$BASE?action=part&key=$KEY&uploadId=$ID&part=$N") && break
    echo "part $N retry $try" >&2; sleep 3
  done
  [ -n "${R:-}" ] || { echo "part $N failed" >&2; exit 1; }
  PARTS="$PARTS$SEP$R"; SEP=","; echo "part $N ok" >&2
done
PARTS="[$PARTS]"
curl -sf -X POST -H "x-upload-token: $TOKEN" -H 'content-type: application/json' --data "$PARTS" "$BASE?action=complete&key=$KEY&uploadId=$ID"; echo
