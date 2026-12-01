#!/bin/sh
# Builds the student app and the admin dashboard and assembles what the Worker serves (ADR 0006):
#   dist/          the landing page (landing/; ADR 0009)
#   dist/app/      the student app (crates/app)
#   dist/admin/    the dashboard (crates/admin), its own bundle, so Learners never download it
#   dist/fonts/    self-hosted fonts; dist/_headers the Content Security Policy
# Usage: scripts/build.sh [--dev]   (release by default)
set -eu
cd "$(dirname "$0")/.."
MODE="--release"
[ "${1:-}" = "--dev" ] && MODE=""
(cd crates/app && trunk build $MODE)
(cd crates/admin && trunk build $MODE)
rm -rf dist
mkdir -p dist/app
cp -R crates/app/dist/. dist/app/
# The landing page at / and /fr/ (docs/landingPRD.md), built from landing/*.toml.
python3 -I scripts/landing.py dist
mkdir -p dist/admin
cp -R crates/admin/dist/. dist/admin/
# Self-hosted fonts shared by the app, the dashboard and the landing page (crates/ui/style/fonts.css).
mkdir -p dist/fonts
while read -r f; do [ -n "$f" ] && cp "node_modules/@fontsource-variable/$f" dist/fonts/; done < crates/ui/style/fonts.list
# Content Security Policy and other headers for every page (ADR 0009).
python3 -I scripts/csp.py dist
echo "Built dist/ (landing), dist/app/ (app) and dist/admin/ (dashboard)."
