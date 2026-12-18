#!/bin/sh
# Run OpenDive: a brain and the client together.
#
#   scripts/talk.sh [client options]   start both, then press Control-Space, type a request, press Return
#                                      (with a speech model, Control-Space is push to talk: hold, speak, let go)
#   scripts/talk.sh stop               stop both
#   scripts/talk.sh log                follow what the client and the brain say
#
# Models come from the environment:
#   OPENDIVE_PROVIDER  planner          deepseek:deepseek-flash               needs DEEPSEEK_API_KEY
#   OPENDIVE_DECIDER   decisions        structured:deepseek:deepseek-flash
#   OPENDIVE_STT       speech to text   mistral:voxtral-mini-latest when MISTRAL_API_KEY is set,
#                                       else off: no push to talk, the box only
#   OPENDIVE_MODE      background | guide | dry-run | drive   (drive also needs --drive-consent)
#
# Keys for a start without a terminal (a double click on the app): if ~/.config/opendive/env
# exists it is read first, as shell, e.g.   export DEEPSEEK_API_KEY=...
#
# The client runs as build/OpenDive.app, an app of its own, so the macOS privacy
# permissions (screen, accessibility, microphone) belong to OpenDive and not to
# your terminal. It is made here on first use from the command-line client.
set -eu
cd "$(dirname "$0")/.."
ENV_FILE="${XDG_CONFIG_HOME:-$HOME/.config}/opendive/env"
# shellcheck disable=SC1090  # the user's own file
[ ! -r "$ENV_FILE" ] || . "$ENV_FILE"
ROOT="$(cd .. && pwd)"
APP="${OPENDIVE_APP:-$PWD/build/OpenDive.app}"
PORT="${OPENDIVE_PORT:-8791}"
RUN="${TMPDIR:-/tmp}/opendive-talk"
PROVIDER="${OPENDIVE_PROVIDER:-deepseek:deepseek-flash}"
DECIDER="${OPENDIVE_DECIDER:-structured:deepseek:deepseek-flash}"
if [ -n "${OPENDIVE_STT:-}" ]; then STT="$OPENDIVE_STT"
elif [ -n "${MISTRAL_API_KEY:-}" ]; then STT="mistral:voxtral-mini-latest"
else STT="off"; fi
MODE="${OPENDIVE_MODE:-background}"

stop() {
  # The space after the port keeps port 8791 from matching 87910.
  pkill -f "freefall serve --port $PORT " 2>/dev/null || true
  pkill -f "OpenDive.app/Contents/MacOS/opendive-client" 2>/dev/null || true
}

make_app() {
  swift build -c release --product freefall-client
  # Built beside it and moved into place, so a step that fails never leaves half an app that looks finished.
  rm -rf "$APP.new"
  mkdir -p "$APP.new/Contents/MacOS"
  cp "$(swift build -c release --show-bin-path)/freefall-client" "$APP.new/Contents/MacOS/opendive-client"
  cp Resources/OpenDiveClient-Info.plist "$APP.new/Contents/Info.plist"
  scripts/sign-local.sh "$APP.new"
  rm -rf "$APP"
  mv "$APP.new" "$APP"
}

# need_key VENDOR ENV: stop early when a chosen model has no key.
need_key() {
  case "$PROVIDER $DECIDER $STT" in
  *"$1:"*)
    eval "value=\${$2:-}"
    [ -n "$value" ] || { echo "$2 is not set: export it, or choose other models (see the top of this script)" >&2; exit 1; }
    ;;
  esac
}

case "${1:-}" in
stop) stop; echo "stopped"; exit 0 ;;
log) exec tail -n 40 -f "$RUN/client.log" "$RUN/brain.log" ;;
esac

BRAIN="$ROOT/.venv/bin/freefall"
[ -x "$BRAIN" ] || { echo "no brain at $BRAIN: run scripts/install.sh first" >&2; exit 1; }
need_key deepseek DEEPSEEK_API_KEY
need_key mistral MISTRAL_API_KEY
[ -d "$APP" ] || make_app

STT_ARGS=""
TALK=""
if [ "$STT" != off ]; then STT_ARGS="--stt $STT"; TALK="--talk"; fi

stop
mkdir -p "$RUN"
: > "$RUN/client.log"
# From the project root, so the brain's own files (its run logs) land where they always do.
# shellcheck disable=SC2086  # STT_ARGS is two words or none
(cd "$ROOT" && exec nohup "$BRAIN" serve --port "$PORT" --provider "$PROVIDER" --decider "$DECIDER" $STT_ARGS > "$RUN/brain.log" 2>&1) &
i=0
until nc -z 127.0.0.1 "$PORT" 2>/dev/null; do
  i=$((i + 1))
  [ "$i" -lt 60 ] || { echo "the brain did not start:" >&2; tail -n 5 "$RUN/brain.log" >&2; stop; exit 1; }
  sleep 0.25
done
# shellcheck disable=SC2086  # TALK is one word or none
open -n "$APP" --stdout "$RUN/client.log" --stderr "$RUN/client.log" --args connect --brain "ws://127.0.0.1:$PORT" \
  --overlay --ask $TALK --tts system --mode "$MODE" "$@"
if [ -z "$TALK" ]; then echo "OpenDive is up: press Control-Space, type a request, press Return."
else echo "OpenDive is up: hold Control-Space, speak, let go (or click the box at the bottom of the screen and type)."; fi
echo "  models   $PROVIDER  |  $DECIDER  |  speech: $STT"
echo "  screen   what is on it goes to those models while this runs"
echo "  log      scripts/talk.sh log        stop: scripts/talk.sh stop"
