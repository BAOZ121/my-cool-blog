#!/bin/sh
set -eu
HUGO_TIMEOUT=${HUGO_TIMEOUT:-5m}
export HUGO_TIMEOUT
cd "$(dirname "$0")/.."

# Render articles, regenerate the index, then render the library with fresh data.
hugo --environment production --minify --cleanDestinationDir "$@"
python3 scripts/build_evidence_library.py public
hugo --environment production --minify --cleanDestinationDir "$@"
python3 scripts/build_evidence_library.py public --check
python3 scripts/validate_site.py public
