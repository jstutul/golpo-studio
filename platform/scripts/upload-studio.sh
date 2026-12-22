#!/usr/bin/env bash
# Builds the studio and uploads it to the private bucket (the server hands it only to paying users).
# Usage: ./upload-studio.sh YOUR_PROJECT_ID
set -e
cd "$(dirname "$0")/../.."
node build.js
( printf '<!DOCTYPE html>\n'; sed 's#<script src="env.js"></script>##' "Golpo Studio.html" ) > /tmp/studio-index.html
gsutil -h "Cache-Control:private, no-store" cp /tmp/studio-index.html "gs://$1.appspot.com/studio/index.html" 2>/dev/null \
  || gsutil -h "Cache-Control:private, no-store" cp /tmp/studio-index.html "gs://$1.firebasestorage.app/studio/index.html"
echo "Studio uploaded."
