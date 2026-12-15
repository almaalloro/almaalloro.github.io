#!/bin/sh
# Publish the committed site (branch main) to SiteGround.
# Uploads every committed file except _-prefixed ones, .gitignore and CNAME,
# and removes files on the server that are no longer in the site.
# Usage: sh _deploy.sh            (publish)
#        sh _deploy.sh --dry-run  (only show what would change)
set -e
cd "$(dirname "$0")"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
git archive main | tar -x -C "$TMP"
rm -rf "$TMP"/_* "$TMP"/.gitignore "$TMP"/CNAME
rsync -rlptvz --delete --checksum $1 -e ssh "$TMP"/ siteground-almaalloro:www/almaalloro.com/public_html/
