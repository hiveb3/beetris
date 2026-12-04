#!/bin/bash
# Builds blurt/index.html: the same game page, served at /beetris/blurt/ so chain.js switches to Blurt.
# <base href="../"> makes every relative file (i18n.js, music/, net/…) load from the main folder, so nothing is copied twice.
# Run from the repo root. The GitHub Pages workflow runs it on every deploy; blurt/ is not committed.
set -euo pipefail
mkdir -p blurt
sed -e 's#<head>#<head>\n<base href="../">#' \
    -e 's#https://hiveb3.github.io/beetris/"#https://hiveb3.github.io/beetris/blurt/"#g' \
    -e 's#with a Hive blockchain theme#with a Blurt blockchain theme#g' \
    -e 's#and dodge downvotes#and no downvotes (it is Blurt)#; s#, dodge downvotes#, no downvotes#g' \
    -e 's#<title>BeeTris | #<title>BeeTris on Blurt | #; s#content="BeeTris | #content="BeeTris on Blurt | #g' \
    -e 's#and Hive chain status panels#and Blurt chain status panels#g' \
    index.html > blurt/index.html
echo "blurt/index.html built"
