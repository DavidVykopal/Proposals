#!/bin/bash
# Sestaví ROADMAPA_PRODUKTU_2027.md (tabulky z portfolio.py) a PDF: ./portfolio/build.sh
cd "$(dirname "$0")"
python3 portfolio.py >/dev/null
python3 -I -c "
t=open('portfolio_tabulky.md').read().split('<!--SPLIT-->')
s=open('ROADMAPA_PRODUKTU_2027.src.md').read().replace('<!--SOUHRN-->',t[0].strip()).replace('<!--UCTY-->',t[1].strip()).replace('<!--SABLONY-->',t[2].strip())
open('../ROADMAPA_PRODUKTU_2027.md','w').write(s)"
cd .. && python3 render_tisk.py ROADMAPA_PRODUKTU_2027.md roadmapa-produktu-2027
