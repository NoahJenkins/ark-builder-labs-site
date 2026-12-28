#!/bin/sh
# Lists the built files that differ from the commit where this branch left main.
# The same source always builds to the same bytes, so a page that is not listed
# is unchanged and needs no look in a browser. Covers dist/ only: api/ and
# vercel.json are not part of the build.
# Usage: pnpm run compare [ref]     (default: origin/main)
set -eu
cd "$(dirname "$0")/.."

old=dist-before
base=$(git merge-base "${1:-origin/main}" HEAD)
rm -rf "$old"
mkdir "$old"
git archive --output="$old/source.tar" "$base"
tar -xf "$old/source.tar" -C "$old"
rm "$old/source.tar"

(cd "$old" && exec node --run build >/dev/null) &
before=$!
node --run build >/dev/null
wait "$before"

status=0
changes=$(git diff --no-index --no-renames --name-status "$old/dist" dist) || status=$?
[ "$status" -le 1 ] || exit "$status"
commit=$(git rev-parse --short "$base")
if [ -z "$changes" ]; then
  echo "The built site is identical to $commit."
else
  echo "Built files that differ from $commit (A added, D deleted, M modified):"
  echo "$changes" | sed "s#$old/dist/##; s#dist/##"
  echo "To see the old site: cd $old && PORT=3001 node --run start"
fi
