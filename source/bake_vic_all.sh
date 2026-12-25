#!/bin/bash
# usage: bake_vic_all.sh N M
cd /home/claude/work
i=0
for c in vicsh $(python3 -c "import sys; sys.path.insert(0,'prev3d'); import vic; print(' '.join(vic.CARRIERS))"); do
  if [ $((i % $2)) -eq $1 ] && [ ! -f vic/$c/_done ]; then
    BAKE_PPM=45 BAKE_SS=2 nice -n 5 python3 prev3d/bake_vic.py $c > hilogs/vic_$c.log 2>&1 && touch vic/$c/_done
  fi
  i=$((i+1))
done
echo FIN $1 > hilogs/vic_worker$1.done
