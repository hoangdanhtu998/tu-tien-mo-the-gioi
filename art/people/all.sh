#!/bin/sh
# Builds the game's files for the given people (default: all seven), four at a time.  sh art/people/all.sh [ids]
cd "$(dirname "$0")/../.."; B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; [ $# = 0 ] && set -- tan-tu tho thuy loi hoa hinh-nhan thoi-mien thuy-nam hoa-nam hinh-nhan-nam thoi-mien-nam; k=0
for p in "$@"; do ("$B" -b --factory-startup --python art/people/build.py -- $p 1024 > art/people/out/$p.log 2>&1) & k=$((k+1)); [ $k = 4 ] && wait; done; wait
grep -hE "RESULT|Error|File \"" $(for p in "$@"; do echo art/people/out/$p.log; done); python art/people/pack.py "$@"
