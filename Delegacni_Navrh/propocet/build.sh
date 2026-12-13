#!/bin/bash
# Sestaví jednosouborovou stavebnici (model vložený do HTML): ./build.sh
cd "$(dirname "$0")"
python3 -I -c "
s=open('stavebnice.src.html').read(); m=open('model.js').read()
open('stavebnice-cile-2027.html','w').write(s.replace('/*MODEL*/', m))"
echo stavebnice-cile-2027.html
