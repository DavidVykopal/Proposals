#!/bin/bash
# Builds dist-share/: the shareable copy of the decks for the whole company,
# without the 18. 12. decks (year-review, vysledky-gamejamu) and without the leadership calculator.
set -e
cd "$(dirname "$0")/.."
rm -rf dist-share
rsync -a --exclude year-review --exclude vysledky-gamejamu --exclude kalkulacka --exclude _template.html --exclude .omc --exclude .DS_Store public/ dist-share/
python3 - <<'PY'
import re
p = 'dist-share/index.html'
s = open(p, encoding='utf-8').read()
s, n = re.subn(r'\s*<li><a href="/(?:year-review|vysledky-gamejamu)/">.*?</li>', '', s, flags=re.S)
assert n == 2, '18. 12. entries not found in index.html'
open(p, 'w', encoding='utf-8').write(s)
PY
grep -rl '/year-review/\|/vysledky-gamejamu/\|/kalkulacka' dist-share && { echo "odkaz na skrytý deck zůstal"; exit 1; } || true
echo "dist-share hotovo"
