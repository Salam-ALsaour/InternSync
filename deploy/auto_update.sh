#!/usr/bin/env bash
# Automatic update of the hosted site from GitHub (CR-17). Run by cron every 5 minutes: it fetches main and, when main
# has new commits, pulls them, rebuilds and restarts what changed, and loads any new showcase data. A change that
# does not touch the site (documents, workflows) is only pulled.
# Cron (ubuntu user): */5 * * * * /home/ubuntu/InternSync/deploy/auto_update.sh >> /home/ubuntu/InternSync/deploy/backups/update.log 2>&1
#
# The last commit that went live is kept in deploy/backups/deployed-commit, so the first run rebuilds once. A commit
# whose build fails is noted in deploy/backups/failed-commit and not tried again, while the site keeps running the
# previous version; the next commit on main is tried. To try the same commit again, delete that file.
set -euo pipefail

main() {
  local state failed dc last head
  cd "$(dirname "$0")/.."
  state="deploy/backups/deployed-commit"
  failed="deploy/backups/failed-commit"
  dc="docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env"
  mkdir -p deploy/backups

  # One run at a time: a rebuild can take longer than 5 minutes.
  command -v flock > /dev/null || { log "flock is missing (package util-linux); nothing deployed"; exit 1; }
  exec 9> deploy/backups/update.lock
  flock -n 9 || exit 0

  git fetch --quiet origin main
  if ! git merge --quiet --ff-only origin/main; then
    log "cannot fast-forward to origin/main (changed files on the server?); nothing deployed"
    exit 1
  fi

  head="$(git rev-parse HEAD)"
  last="$(cat "$state" 2> /dev/null || true)"
  [ "$head" = "$last" ] && exit 0
  [ "$head" = "$(cat "$failed" 2> /dev/null || true)" ] && exit 0

  # The files changed since the last version that went live; unknown on the first run.
  local known=0 files=""
  if [ -n "$last" ] && git cat-file -e "$last^{commit}" 2> /dev/null; then
    known=1
    files="$(git diff --name-only "$last" "$head")"
  fi
  if [ "$known" = 1 ] && ! grep -qvE '\.md$|^docs/|^\.github/|^ai-eval/' <<< "$files"; then
    log "${head:0:7}: no change to the site, nothing to rebuild"
    echo "$head" > "$state"
    exit 0
  fi

  log "${head:0:7}: rebuilding"
  if ! $dc up -d --build; then
    fail "$head" "build failed; the site keeps running the previous version (see the lines above)"
  fi
  # Caddy reads the Caddyfile only when it starts, and the container keeps the old file until it is restarted.
  if [ "$known" = 0 ] || grep -qx 'deploy/Caddyfile' <<< "$files"; then
    $dc restart web
  fi
  if ! wait_for_api "$dc"; then
    fail "$head" "the API did not answer within 5 minutes; check: $dc logs api"
  fi
  # Adds only what is missing, so it is safe after every update (CR-15).
  $dc exec -T api python -m app.seed --showcase > /dev/null || log "showcase data not loaded; the site runs anyway"
  echo "$head" > "$state"
  rm -f "$failed"
  # Remove the images the rebuild replaced, so the disk does not fill up.
  docker image prune -f > /dev/null || true
  log "${head:0:7}: live"
}

log() { echo "$(date -Is) $*"; }

fail() {
  echo "$1" > deploy/backups/failed-commit
  log "${1:0:7}: $2"
  exit 1
}

# Waits until the API answers its health check (it runs the database migrations when it starts).
wait_for_api() {
  local i
  for i in $(seq 60); do
    if $1 exec -T api python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/v1/health', timeout=3)" > /dev/null 2>&1; then
      return 0
    fi
    sleep 5
  done
  return 1
}

# The whole file is read before main runs, so a pull that changes this script cannot disturb the run in progress.
main "$@"
exit
