#!/bin/sh
# Sign an app for this Mac:   scripts/sign-local.sh path/to/Some.app
#
# With the local identity (run scripts/local-identity.sh once) macOS keeps the app's privacy
# permissions across rebuilds. Without it the signature is ad hoc: every rebuild is a new app
# to macOS, which then asks for the permissions again.
set -eu
APP="$1"
KC="$HOME/Library/Keychains/freefall-signing.keychain-db"
if [ ! -f "$KC" ]; then
  codesign --force --sign - "$APP"
  echo "signed ad hoc: run scripts/local-identity.sh once to keep permissions across rebuilds" >&2
  exit 0
fi
ID="$("$(dirname "$0")/local-identity.sh")"
# codesign only finds identities on the user's keychain search list: add the signing keychain
# while this runs, and put the list back after.
OLD="$(security list-keychains -d user)"
trap 'eval "security list-keychains -d user -s $OLD"' EXIT
eval "security list-keychains -d user -s $OLD \"\$KC\""
codesign --keychain "$KC" --force --sign "$ID" "$APP"
